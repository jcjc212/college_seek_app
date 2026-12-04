import joblib
import numpy as np
import pandas as pd
from imblearn.over_sampling import SMOTENC
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score
from sklearn.model_selection import RepeatedStratifiedKFold, StratifiedKFold

from nb_model import MixedNaiveBayes

DATA_PATH = "data/clean_data.csv"
CANDIDATE_MODEL_PATH = "college_seek_model_mixed_smotenc.joblib"

GRADE_FEATURES = ["core_avg", "applied_avg", "specialized_avg"]
RIASEC_FEATURES = ["R_score", "I_score", "A_score", "S_score", "E_score", "C_score"]
NUMERIC_FEATURES = GRADE_FEATURES + RIASEC_FEATURES
STRAND_FEATURE = "strand"
TARGET = "program"

MIN_REAL_SAMPLES = 15
TARGET_PER_CLASS = 30
RANDOM_STATE = 42


def postprocess_numeric(arr: np.ndarray) -> np.ndarray:
    """Clip synthetic numeric rows back onto valid grade and RIASEC ranges."""
    out = arr.copy().astype(float)
    # Grade columns: indices 0..2
    out[:, :3] = np.clip(np.round(out[:, :3], 2), 70.0, 95.0)
    # RIASEC columns: indices 3..8
    out[:, 3:] = np.clip(np.rint(out[:, 3:]), 0.0, 20.0)
    return out


def resample_fold_train(X_num_tr, X_str_tr, y_tr, seed):
    counts_tr = pd.Series(y_tr).value_counts()
    strategy = {
        cls: TARGET_PER_CLASS
        for cls, cnt in counts_tr.items()
        if cnt < TARGET_PER_CLASS
    }
    if not strategy:
        return X_num_tr, X_str_tr, y_tr

    min_cnt = min(counts_tr[list(strategy.keys())])
    k_nb = max(1, min(5, int(min_cnt) - 1))

    # Combine strand + numeric into one DataFrame for SMOTENC (strand at index 0)
    df_tr = pd.DataFrame(X_num_tr, columns=NUMERIC_FEATURES)
    df_tr.insert(0, STRAND_FEATURE, X_str_tr)

    smote = SMOTENC(
        categorical_features=[0],
        sampling_strategy=strategy,
        k_neighbors=k_nb,
        random_state=seed,
    )
    df_res, y_res = smote.fit_resample(df_tr, y_tr)
    num_res = postprocess_numeric(df_res[NUMERIC_FEATURES].values)
    str_res = df_res[STRAND_FEATURE].astype(str).values
    return num_res, str_res, y_res


def top_k_hit(truth, ranked, k):
    return float(np.mean([actual in row[:k] for actual, row in zip(truth, ranked)]))


def mrr_score(truth, ranked):
    rr = []
    for actual, row in zip(truth, ranked):
        matches = np.where(row == actual)[0]
        rr.append(1.0 / (int(matches[0]) + 1) if len(matches) > 0 else 0.0)
    return float(np.mean(rr))


def main():
    df = pd.read_csv(DATA_PATH)
    required = NUMERIC_FEATURES + [STRAND_FEATURE, TARGET]
    df = df[required].copy()
    for col in NUMERIC_FEATURES:
        df[col] = pd.to_numeric(df[col], errors="coerce")
    df[STRAND_FEATURE] = df[STRAND_FEATURE].astype("string").str.strip()
    df[TARGET] = df[TARGET].astype("string").str.strip()
    df = df.dropna(subset=required).reset_index(drop=True)
    df = df[(df[STRAND_FEATURE] != "") & (df[TARGET] != "")].reset_index(drop=True)

    counts = df[TARGET].value_counts()
    valid_programs = counts[counts >= MIN_REAL_SAMPLES].index.tolist()
    df = df[df[TARGET].isin(valid_programs)].reset_index(drop=True)

    X_num = df[NUMERIC_FEATURES].astype(float).values
    X_str = df[STRAND_FEATURE].astype(str).values
    y = df[TARGET].astype(str).values
    classes = np.unique(y)

    # 1. Leak-free 5-fold CV for your tuned MixedNaiveBayes (alpha=0.001, weight=3.0)
    skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)
    all_true, all_pred, all_ranked = [], [], []

    for fold, (tr_idx, te_idx) in enumerate(skf.split(X_num, y), start=1):
        num_tr, str_tr, y_tr = resample_fold_train(
            X_num[tr_idx], X_str[tr_idx], y[tr_idx], RANDOM_STATE + fold
        )
        model = MixedNaiveBayes(alpha=0.001, strand_weight=3.0, var_smoothing=1e-9)
        model.fit(num_tr, str_tr, y_tr)

        all_true.extend(y[te_idx])
        all_pred.extend(model.predict(X_num[te_idx], X_str[te_idx]))
        all_ranked.extend(model.predict_top_k(X_num[te_idx], X_str[te_idx], k=5))

    ranked_arr = np.array(all_ranked, dtype=object)
    print("=== LEAK-FREE 5-FOLD CV (MixedNaiveBayes w=3.0, alpha=0.001 + Train-Fold SMOTENC) ===")
    print(f"Top-1 Accuracy:    {accuracy_score(all_true, all_pred) * 100:.2f}%")
    print(f"Macro Precision:   {precision_score(all_true, all_pred, labels=classes, average='macro', zero_division=0) * 100:.2f}%")
    print(f"Macro Recall:      {recall_score(all_true, all_pred, labels=classes, average='macro', zero_division=0) * 100:.2f}%")
    print(f"Macro F1:          {f1_score(all_true, all_pred, labels=classes, average='macro', zero_division=0) * 100:.2f}%")
    print(f"Top-3 Hit Rate:    {top_k_hit(all_true, ranked_arr, 3) * 100:.2f}%")
    print(f"Top-5 Hit Rate:    {top_k_hit(all_true, ranked_arr, 5) * 100:.2f}%")
    print(f"MRR:               {mrr_score(all_true, ranked_arr):.4f}")

    # 2. Quick repeated CV comparison across configs (leak-free on real test folds)
    configs = {
        "Standard (w=1.0, a=1.0)": (1.0, 1.0, 1e-9),
        "Tuned    (w=3.0, a=0.001)": (0.001, 3.0, 1e-9),
    }
    rskf = RepeatedStratifiedKFold(n_splits=5, n_repeats=5, random_state=RANDOM_STATE)
    print("\n=== REPEATED 5x5 CV COMPARISON (Real Test Folds) ===")
    for label, (a, w, v) in configs.items():
        t1, t3, t5, mrrs = [], [], [], []
        for split_i, (tr_idx, te_idx) in enumerate(rskf.split(X_num, y), start=1):
            num_tr, str_tr, y_tr = resample_fold_train(
                X_num[tr_idx], X_str[tr_idx], y[tr_idx], RANDOM_STATE + split_i
            )
            m = MixedNaiveBayes(alpha=a, strand_weight=w, var_smoothing=v)
            m.fit(num_tr, str_tr, y_tr)
            rk = np.array(m.predict_top_k(X_num[te_idx], X_str[te_idx], k=5), dtype=object)
            truth = y[te_idx]
            t1.append(np.mean(rk[:, 0] == truth))
            t3.append(top_k_hit(truth, rk, 3))
            t5.append(top_k_hit(truth, rk, 5))
            mrrs.append(mrr_score(truth, rk))
        print(
            f"{label:28s} | Top-1: {np.mean(t1)*100:5.2f}% | "
            f"Top-3: {np.mean(t3)*100:5.2f}% | Top-5: {np.mean(t5)*100:5.2f}% | "
            f"MRR: {np.mean(mrrs):.4f}"
        )

    # 3. Fit candidate final model on 10-program real set balanced to TARGET_PER_CLASS
    num_full, str_full, y_full = resample_fold_train(X_num, X_str, y, RANDOM_STATE)
    final_model = MixedNaiveBayes(alpha=0.001, strand_weight=3.0, var_smoothing=1e-9)
    final_model.fit(num_full, str_full, y_full)
    joblib.dump(final_model, CANDIDATE_MODEL_PATH)
    print(f"\nSaved candidate MixedNaiveBayes model ({len(y_full)} rows) to {CANDIDATE_MODEL_PATH}")


if __name__ == "__main__":
    main()