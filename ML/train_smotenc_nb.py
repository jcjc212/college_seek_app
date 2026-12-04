import joblib
import numpy as np
import pandas as pd
from imblearn.over_sampling import SMOTENC
from sklearn.base import BaseEstimator, ClassifierMixin, clone
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score
from sklearn.model_selection import StratifiedKFold
from sklearn.naive_bayes import CategoricalNB, GaussianNB
from sklearn.preprocessing import OneHotEncoder

# --- 1. CONFIGURE TO MATCH YOUR CSV HEADERS ---
CSV_PATH = "data/clean_data.csv"
# Keep separate from college_seek_model.joblib while comparing; switch when ready
MODEL_OUT_PATH = "college_seek_model_smotenc.joblib"
TARGET_COL = "program"
STRAND_COL = "strand"
NUMERIC_COLS = [
    "core_avg",
    "applied_avg",
    "specialized_avg",
    "R_score",
    "I_score",
    "A_score",
    "S_score",
    "E_score",
    "C_score",
]
RIASEC_COLS = ["R_score", "I_score", "A_score", "S_score", "E_score", "C_score"]
GRADE_COLS = ["core_avg", "applied_avg", "specialized_avg"]

MIN_REAL_SAMPLES = 15
TARGET_PER_CLASS = 30
RANDOM_STATE = 42


def postprocess_resampled_df(X_res: pd.DataFrame) -> pd.DataFrame:
    """Keep synthetic rows within valid domain bounds after SMOTENC interpolation."""
    out = X_res.copy()
    for col in RIASEC_COLS:
        if col in out.columns:
            out[col] = np.clip(np.rint(out[col].astype(float)), 0, 20).astype(int)
    for col in GRADE_COLS:
        if col in out.columns:
            out[col] = np.clip(np.round(out[col].astype(float), 2), 70.0, 95.0)
    return out


class HybridNaiveBayes(BaseEstimator, ClassifierMixin):
    """Combines GaussianNB on numeric features + CategoricalNB on one-hot strand."""

    def __init__(
        self,
        var_smoothing=1e-9,
        alpha=1.0,
        numeric_weight=1.0,
        cat_weight=1.0,
    ):
        self.var_smoothing = var_smoothing
        self.alpha = alpha
        self.numeric_weight = numeric_weight
        self.cat_weight = cat_weight

    def _make_cat_encoder(self):
        try:
            return OneHotEncoder(handle_unknown="ignore", sparse_output=False)
        except TypeError:
            return OneHotEncoder(handle_unknown="ignore", sparse=False)

    def fit(self, X: pd.DataFrame, y):
        self.classes_ = np.unique(y)
        self.gnb_ = GaussianNB(var_smoothing=self.var_smoothing)
        self.cnb_ = CategoricalNB(alpha=self.alpha)
        self.ohe_ = self._make_cat_encoder()

        X_num = X[NUMERIC_COLS].astype(float).values
        X_cat = self.ohe_.fit_transform(X[[STRAND_COL]].astype(str))

        self.gnb_.fit(X_num, y)
        self.cnb_.fit(X_cat, y)
        return self

    def predict_log_proba(self, X: pd.DataFrame) -> np.ndarray:
        X_num = X[NUMERIC_COLS].astype(float).values
        X_cat = self.ohe_.transform(X[[STRAND_COL]].astype(str))

        log_p_num = self.numeric_weight * self.gnb_.predict_log_proba(X_num)
        log_p_cat = self.cat_weight * self.cnb_.predict_log_proba(X_cat)
        return log_p_num + log_p_cat

    def predict_proba(self, X: pd.DataFrame) -> np.ndarray:
        log_probs = self.predict_log_proba(X)
        max_lp = np.max(log_probs, axis=1, keepdims=True)
        probs = np.exp(log_probs - max_lp)
        return probs / np.sum(probs, axis=1, keepdims=True)

    def predict(self, X: pd.DataFrame):
        probs = self.predict_proba(X)
        idx = np.argmax(probs, axis=1)
        return self.classes_[idx]


def compute_ranking_metrics(y_true, probs, classes):
    n = len(y_true)
    top1_hits = 0
    top2_hits = 0
    top3_hits = 0
    top5_hits = 0
    reciprocal_ranks = []

    for true_label, row_probs in zip(y_true, probs):
        ranked_indices = np.argsort(-row_probs)
        ranked_labels = [classes[i] for i in ranked_indices]

        if ranked_labels[0] == true_label:
            top1_hits += 1
        if true_label in ranked_labels[:2]:
            top2_hits += 1
        if true_label in ranked_labels[:3]:
            top3_hits += 1
        if true_label in ranked_labels[:5]:
            top5_hits += 1

        rank = ranked_labels.index(true_label) + 1
        reciprocal_ranks.append(1.0 / rank)

    return {
        "top1": top1_hits / n,
        "top2": top2_hits / n,
        "top3": top3_hits / n,
        "top5": top5_hits / n,
        "mrr": float(np.mean(reciprocal_ranks)),
    }


def main():
    df = pd.read_csv(CSV_PATH)
    df[TARGET_COL] = df[TARGET_COL].astype(str).str.strip()
    df[STRAND_COL] = df[STRAND_COL].astype(str).str.strip()

    counts = df[TARGET_COL].value_counts()
    valid_programs = counts[counts >= MIN_REAL_SAMPLES].index.tolist()
    print(f"Retained {len(valid_programs)} programs with >= {MIN_REAL_SAMPLES} real samples:")
    for prog in valid_programs:
        print(f"  - {prog}: {counts[prog]} real rows")

    df_sub = df[df[TARGET_COL].isin(valid_programs)].copy()
    feature_cols = [STRAND_COL] + NUMERIC_COLS
    X = df_sub[feature_cols].copy()
    y = df_sub[TARGET_COL].values

    # --- 2. LEAK-FREE 5-FOLD STRATIFIED CV (SMOTENC ON TRAINING FOLD ONLY) ---
    skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)
    base_model = HybridNaiveBayes(
        var_smoothing=1e-9,
        alpha=1.0,
        numeric_weight=1.0,
        cat_weight=1.0,
    )

    all_y_true = []
    all_y_pred = []
    all_probs = []

    for fold, (train_idx, val_idx) in enumerate(skf.split(X, y), start=1):
        X_tr, y_tr = X.iloc[train_idx].copy(), y[train_idx]
        X_va, y_va = X.iloc[val_idx].copy(), y[val_idx]

        tr_counts = pd.Series(y_tr).value_counts()
        strategy = {
            cls: TARGET_PER_CLASS
            for cls, cnt in tr_counts.items()
            if cnt < TARGET_PER_CLASS
        }

        if strategy:
            min_tr_class = min(tr_counts[list(strategy.keys())])
            k_nb = max(1, min(5, int(min_tr_class) - 1))
            smote = SMOTENC(
                categorical_features=[0],
                sampling_strategy=strategy,
                k_neighbors=k_nb,
                random_state=RANDOM_STATE + fold,
            )
            X_tr_bal, y_tr_bal = smote.fit_resample(X_tr, y_tr)
            X_tr_bal = postprocess_resampled_df(X_tr_bal)
        else:
            X_tr_bal, y_tr_bal = X_tr, y_tr

        clf = clone(base_model)
        clf.fit(X_tr_bal, y_tr_bal)

        probs_va = clf.predict_proba(X_va)
        preds_va = clf.predict(X_va)

        all_y_true.extend(y_va)
        all_y_pred.extend(preds_va)
        all_probs.append(probs_va)

    oof_probs = np.vstack(all_probs)
    oof_ranking = compute_ranking_metrics(
        all_y_true,
        oof_probs,
        base_model.fit(X, y).classes_,
    )
    macro_p = precision_score(all_y_true, all_y_pred, average="macro", zero_division=0)
    macro_r = recall_score(all_y_true, all_y_pred, average="macro", zero_division=0)
    macro_f1 = f1_score(all_y_true, all_y_pred, average="macro", zero_division=0)

    print("\n=== LEAK-FREE 5-FOLD CV RESULTS (EVALUATED ON REAL TEST FOLDS ONLY) ===")
    print(f"Accuracy (Top-1): {accuracy_score(all_y_true, all_y_pred) * 100:.2f}%")
    print(f"Precision (macro): {macro_p * 100:.2f}%")
    print(f"Recall (macro):    {macro_r * 100:.2f}%")
    print(f"F1-score (macro):  {macro_f1 * 100:.2f}%")
    print("\n--- TOP-K HIT RATES & MRR ---")
    print(f"Top-1: {oof_ranking['top1'] * 100:.2f}%")
    print(f"Top-2: {oof_ranking['top2'] * 100:.2f}%")
    print(f"Top-3: {oof_ranking['top3'] * 100:.2f}%")
    print(f"Top-5: {oof_ranking['top5'] * 100:.2f}%")
    print(f"MRR:   {oof_ranking['mrr']:.4f}")

    # --- 3. FIT FINAL MODEL ON FULL 10-PROGRAM REAL SET BALANCED TO TARGET_PER_CLASS ---
    full_counts = pd.Series(y).value_counts()
    full_strategy = {
        cls: TARGET_PER_CLASS
        for cls, cnt in full_counts.items()
        if cnt < TARGET_PER_CLASS
    }
    if full_strategy:
        min_full = min(full_counts[list(full_strategy.keys())])
        k_full = max(1, min(5, int(min_full) - 1))
        smote_full = SMOTENC(
            categorical_features=[0],
            sampling_strategy=full_strategy,
            k_neighbors=k_full,
            random_state=RANDOM_STATE,
        )
        X_final, y_final = smote_full.fit_resample(X, y)
        X_final = postprocess_resampled_df(X_final)
    else:
        X_final, y_final = X, y

    final_model = clone(base_model)
    final_model.fit(X_final, y_final)
    joblib.dump(final_model, MODEL_OUT_PATH)
    print(f"\nSaved balanced final model ({len(y_final)} rows) to {MODEL_OUT_PATH}")


if __name__ == "__main__":
    main()