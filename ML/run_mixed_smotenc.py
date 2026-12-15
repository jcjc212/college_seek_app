from pathlib import Path

from imblearn.over_sampling import SMOTENC
import joblib
from nb_model import MixedNaiveBayes
import numpy as np
import pandas as pd
from sklearn.metrics import accuracy_score, f1_score, precision_score
from sklearn.model_selection import RepeatedStratifiedKFold, StratifiedKFold

BASE_ML_DIR = Path(__file__).resolve().parent
DEFAULT_DATA_PATH = BASE_ML_DIR / "data" / "clean_data.csv"
DEFAULT_MODEL_PATH = BASE_ML_DIR / "college_seek_model.joblib"
DEFAULT_BACKUP_PATH = BASE_ML_DIR / "college_seek_model_backup.joblib"

GRADE_FEATURES = ["core_avg", "applied_avg", "specialized_avg"]
RIASEC_FEATURES = ["R_score", "I_score", "A_score", "S_score", "E_score", "C_score"]
NUMERIC_FEATURES = GRADE_FEATURES + RIASEC_FEATURES
STRAND_FEATURE = "strand"
TARGET = "program"

MIN_REAL_SAMPLES = 15
TARGET_PER_CLASS = 30
RANDOM_STATE = 42
MODEL_PARAMS = {"alpha": 0.001, "strand_weight": 3.0, "var_smoothing": 0.3}

GRADE_MIDPOINTS = [
    (90.0, 100.0, 95.0),
    (85.0, 89.0, 87.0),
    (80.0, 84.0, 82.0),
    (75.0, 79.0, 77.0),
]
BELOW_75_VALUE = 72.0

# snap grades to range midpoints for consistency
def snap_grades_to_midpoint(arr: np.ndarray) -> np.ndarray:
  vals = arr.copy().astype(float)
  snapped = np.full_like(vals, np.nan, dtype=float)

  for low, high, midpoint in GRADE_MIDPOINTS:
    mask = (vals >= low) & (vals <= high)
    snapped[mask] = midpoint

  below_mask = np.isnan(snapped) & ~np.isnan(vals) & (vals < 75.0)
  snapped[below_mask] = BELOW_75_VALUE

  still_unmapped = np.isnan(snapped) & ~np.isnan(vals)
  if np.any(still_unmapped):
    candidates = np.array(
        [m for _, _, m in GRADE_MIDPOINTS] + [BELOW_75_VALUE], dtype=float
    )
    nearest_idx = np.argmin(
        np.abs(vals[still_unmapped][:, None] - candidates[None, :]), axis=1
    )
    snapped[still_unmapped] = candidates[nearest_idx]

  return snapped


def postprocess_numeric(df_num: pd.DataFrame) -> pd.DataFrame:
  """Snap synthetic grades to band midpoints and clip RIASEC scores to [0, 20]."""
  out = df_num.copy()
  for col in GRADE_FEATURES:
    if col in out.columns:
      out[col] = snap_grades_to_midpoint(out[col].to_numpy(dtype=float))
  for col in RIASEC_FEATURES:
    if col in out.columns:
      vals = pd.to_numeric(out[col], errors="coerce").to_numpy(dtype=float)
      out[col] = np.clip(np.rint(vals), 0.0, 20.0)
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

  df_tr = pd.DataFrame(X_num_tr, columns=NUMERIC_FEATURES)
  df_tr.insert(0, STRAND_FEATURE, X_str_tr)

  smote = SMOTENC(
      categorical_features=[0],
      sampling_strategy=strategy,
      k_neighbors=k_nb,
      random_state=seed,
  )
  df_res, y_res = smote.fit_resample(df_tr, y_tr)
  num_res_df = postprocess_numeric(df_res[NUMERIC_FEATURES])
  num_res = num_res_df[NUMERIC_FEATURES].to_numpy(dtype=float)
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


def prepare_dataset(raw_df: pd.DataFrame):
  required = NUMERIC_FEATURES + [STRAND_FEATURE, TARGET]
  missing_cols = [col for col in required if col not in raw_df.columns]
  if missing_cols:
    raise ValueError(f"Missing required CSV columns: {', '.join(missing_cols)}")

  df = raw_df[required].copy()
  for col in NUMERIC_FEATURES:
    df[col] = pd.to_numeric(df[col], errors="coerce")
  for col in GRADE_FEATURES:
    df[col] = snap_grades_to_midpoint(df[col].to_numpy(dtype=float))
  df[STRAND_FEATURE] = df[STRAND_FEATURE].astype("string").str.strip()
  df[TARGET] = df[TARGET].astype("string").str.strip()
  df = df.dropna(subset=required).reset_index(drop=True)
  df = df[(df[STRAND_FEATURE] != "") & (df[TARGET] != "")].reset_index(drop=True)

  counts = df[TARGET].value_counts()
  valid_programs = counts[counts >= MIN_REAL_SAMPLES].index.tolist()
  df = df[df[TARGET].isin(valid_programs)].reset_index(drop=True)

  if len(valid_programs) < 2 or len(df) < MIN_REAL_SAMPLES * 2:
    raise ValueError(
        "Not enough valid data after filtering (need at least 2 programs with"
        f" >= {MIN_REAL_SAMPLES} rows each)."
    )

  X_num = df[NUMERIC_FEATURES].astype(float).values
  X_str = df[STRAND_FEATURE].astype(str).values
  y = df[TARGET].astype(str).values
  classes = np.unique(y)
  return df, X_num, X_str, y, classes


def run_5fold_cv(X_num, X_str, y):
  skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)
  all_true, all_pred, all_ranked = [], [], []

  for fold, (tr_idx, te_idx) in enumerate(skf.split(X_num, y), start=1):
    num_tr, str_tr, y_tr = resample_fold_train(
        X_num[tr_idx], X_str[tr_idx], y[tr_idx], RANDOM_STATE + fold
    )
    model = MixedNaiveBayes(**MODEL_PARAMS)
    model.fit(num_tr, str_tr, y_tr)

    all_true.extend(y[te_idx])
    all_pred.extend(model.predict(X_num[te_idx], X_str[te_idx]))
    all_ranked.extend(model.predict_top_k(X_num[te_idx], X_str[te_idx], k=5))

  return all_true, all_pred, np.array(all_ranked, dtype=object)


def train_from_dataframe(
    raw_df: pd.DataFrame,
    model_path: Path = DEFAULT_MODEL_PATH,
    backup_path: Path = DEFAULT_BACKUP_PATH,
):
  df, X_num, X_str, y, classes = prepare_dataset(raw_df)
  all_true, all_pred, ranked_arr = run_5fold_cv(X_num, X_str, y)

  num_full, str_full, y_full = resample_fold_train(X_num, X_str, y, RANDOM_STATE)
  final_model = MixedNaiveBayes(**MODEL_PARAMS)
  final_model.fit(num_full, str_full, y_full)

  model_path = Path(model_path)
  backup_path = Path(backup_path)
  if model_path.exists():
    joblib.dump(joblib.load(model_path), backup_path)

  joblib.dump(final_model, model_path)

  return {
      "rows_uploaded": int(len(raw_df)),
      "valid_rows": int(len(df)),
      "balanced_rows": int(len(y_full)),
      "programs_count": int(len(classes)),
      "programs": sorted(classes.tolist()),
      "metrics": {
          "top1_accuracy": round(
              float(accuracy_score(all_true, all_pred)) * 100, 2
          ),
          "macro_precision": round(
              float(
                  precision_score(
                      all_true,
                      all_pred,
                      labels=classes,
                      average="macro",
                      zero_division=0,
                  )
              )
- 100,
              2,
          ),
          "macro_f1": round(
              float(
                  f1_score(
                      all_true,
                      all_pred,
                      labels=classes,
                      average="macro",
                      zero_division=0,
                  )
              )
- 100,
              2,
          ),
          "top3_hit_rate": round(top_k_hit(all_true, ranked_arr, 3) * 100, 2),
          "top4_hit_rate": round(top_k_hit(all_true, ranked_arr, 4) * 100, 2),
          "top5_hit_rate": round(top_k_hit(all_true, ranked_arr, 5) * 100, 2),
          "mrr": round(mrr_score(all_true, ranked_arr), 4),
      },
  }


def main():
  raw_df = pd.read_csv(DEFAULT_DATA_PATH)
  _, X_num, X_str, y, classes = prepare_dataset(raw_df)
  all_true, all_pred, ranked_arr = run_5fold_cv(X_num, X_str, y)

  print("=== LEAK-FREE 5-FOLD CV ===")
  print(f"Top-1 Accuracy:    {accuracy_score(all_true, all_pred) * 100:.2f}%")
  print(
      "Macro Precision:  "
      f" {precision_score(all_true, all_pred, labels=classes, average='macro', zero_division=0) * 100:.2f}%"
  )
  print(
      "Macro F1:         "
      f" {f1_score(all_true, all_pred, labels=classes, average='macro', zero_division=0) * 100:.2f}%"
  )
  print(f"Top-3 Hit Rate:    {top_k_hit(all_true, ranked_arr, 3) * 100:.2f}%")
  print(f"Top-4 Hit Rate:    {top_k_hit(all_true, ranked_arr, 4) * 100:.2f}%")
  print(f"Top-5 Hit Rate:    {top_k_hit(all_true, ranked_arr, 5) * 100:.2f}%")
  print(f"MRR:               {mrr_score(all_true, ranked_arr):.4f}")

  configs = {
      "Standard (w=1.0, a=1.0)": (1.0, 1.0, 1e-9),
      "Tuned    (w=3.0, a=0.001)": (0.001, 3.0, 0.3),
  }
  rskf = RepeatedStratifiedKFold(
      n_splits=5, n_repeats=5, random_state=RANDOM_STATE
  )
  print("\n=== REPEATED 5x5 CV COMPARISON (Real Test Folds) ===")
  for label, (a, w, v) in configs.items():
    t1, t3, t4, t5, precs, mrrs = [], [], [], [], [], []
    for split_i, (tr_idx, te_idx) in enumerate(rskf.split(X_num, y), start=1):
      num_tr, str_tr, y_tr = resample_fold_train(
          X_num[tr_idx], X_str[tr_idx], y[tr_idx], RANDOM_STATE + split_i
      )
      m = MixedNaiveBayes(alpha=a, strand_weight=w, var_smoothing=v)
      m.fit(num_tr, str_tr, y_tr)
      preds = m.predict(X_num[te_idx], X_str[te_idx])
      rk = np.array(
          m.predict_top_k(X_num[te_idx], X_str[te_idx], k=5), dtype=object
      )
      truth = y[te_idx]
      t1.append(np.mean(rk[:, 0] == truth))
      t3.append(top_k_hit(truth, rk, 3))
      t4.append(top_k_hit(truth, rk, 4))
      t5.append(top_k_hit(truth, rk, 5))
      precs.append(
          precision_score(
              truth, preds, labels=classes, average="macro", zero_division=0
          )
      )
      mrrs.append(mrr_score(truth, rk))
    print(
        f"{label:28s} | Top-1: {np.mean(t1)*100:5.2f}% | "
        f"Prec: {np.mean(precs)*100:5.2f}% | "
        f"Top-3: {np.mean(t3)*100:5.2f}% | Top-4: {np.mean(t4)*100:5.2f}% | "
        f"Top-5: {np.mean(t5)*100:5.2f}% | MRR: {np.mean(mrrs):.4f}"
    )


if __name__ == "__main__":
  main()