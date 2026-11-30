import numpy as np
import pandas as pd
import joblib

from sklearn.model_selection import StratifiedKFold, RepeatedStratifiedKFold
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    classification_report,
)

from nb_model import MixedNaiveBayes



DATA_PATH = "data/clean_data.csv"
MODEL_PATH = "college_seek_model.joblib"

GRADE_FEATURES = ["core_avg", "applied_avg", "specialized_avg"]
RIASEC_FEATURES = ["R_score", "I_score", "A_score", "S_score", "E_score", "C_score"]
NUMERIC_FEATURES = GRADE_FEATURES + RIASEC_FEATURES
STRAND_FEATURE = "strand"
TARGET = "program"

ALPHA = 0.001
STRAND_WEIGHT = 3.0
VAR_SMOOTHING = 1e-9

N_SPLITS = 3
N_REPEATS = 10
RANDOM_STATE = 42



df = pd.read_csv(DATA_PATH)
required_columns = NUMERIC_FEATURES + [STRAND_FEATURE, TARGET]
df = df[required_columns].copy()

for column in NUMERIC_FEATURES:
    df[column] = pd.to_numeric(df[column], errors="coerce")

df[STRAND_FEATURE] = df[STRAND_FEATURE].astype("string").str.strip()
df[TARGET] = df[TARGET].astype("string").str.strip()

df = df.dropna(subset=required_columns).reset_index(drop=True)
df = df[(df[STRAND_FEATURE] != "") & (df[TARGET] != "")].reset_index(drop=True)

X_numeric = df[NUMERIC_FEATURES].astype(float).values
X_strand = df[STRAND_FEATURE].astype(str).values
y = df[TARGET].astype(str).values

classes = np.unique(y)
counts = pd.Series(y).value_counts()

print("=" * 85)
print("COLLEGE SEEK-APP: GRADES + RIASEC + STRAND")
print("=" * 85)
print(f"\nTotal records: {len(df)}")
print(f"Programs: {len(classes)}")
print(f"Strands: {len(np.unique(X_strand))}")

print("\nSTUDENTS PER PROGRAM")
print(counts.to_string())
print("\nSTUDENTS PER STRAND")
print(pd.Series(X_strand).value_counts().to_string())

if counts.min() < 2:
    raise SystemExit(
        "A program has only 1 student, so cross-validation can't run. "
        "Remove it or collect more data."
    )
if counts.min() < 3:
    print("\nWARNING: some programs have fewer than 3 students. "
          "Their results are mostly noise.")

n_splits = int(min(N_SPLITS, counts.min()))

print("\nBASELINES (the model must clearly beat these)")
print(f"Random chance (1 / programs):    {1 / len(classes) * 100:.2f}%")
print(f"Always guess the biggest program: {counts.max() / len(y) * 100:.2f}%")

print("\nFEATURE CONFIGURATION")
print(f"Strand weight: {STRAND_WEIGHT} | Alpha: {ALPHA} | Var smoothing: {VAR_SMOOTHING}")


def top_k_hit(truth, ranked, k):
    return np.mean([actual in row[:k] for actual, row in zip(truth, ranked)])



skf = StratifiedKFold(n_splits=n_splits, shuffle=True, random_state=RANDOM_STATE)
all_true, all_pred, all_ranked = [], [], []

for fold, (train_idx, test_idx) in enumerate(skf.split(X_numeric, y), start=1):
    model = MixedNaiveBayes(ALPHA, STRAND_WEIGHT, VAR_SMOOTHING)
    model.fit(X_numeric[train_idx], X_strand[train_idx], y[train_idx])

    all_true.extend(y[test_idx])
    all_pred.extend(model.predict(X_numeric[test_idx], X_strand[test_idx]))
    all_ranked.extend(model.predict_top_k(X_numeric[test_idx], X_strand[test_idx], k=5))
    print(f"Fold {fold} completed.")

print("\n" + "=" * 85)
print("CROSS-VALIDATION RESULTS (one split)")
print("=" * 85)
print(f"Accuracy (top-1): {accuracy_score(all_true, all_pred) * 100:.2f}%")
print(f"Precision (macro): {precision_score(all_true, all_pred, labels=classes, average='macro', zero_division=0) * 100:.2f}%")
print(f"Recall (macro):    {recall_score(all_true, all_pred, labels=classes, average='macro', zero_division=0) * 100:.2f}%")
print(f"F1-score (macro):  {f1_score(all_true, all_pred, labels=classes, average='macro', zero_division=0) * 100:.2f}%")

print("\nTOP-K HIT RATES")
for k in (1, 3, 5):
    chance = min(k / len(classes), 1) * 100
    print(f"Top-{k}: {top_k_hit(all_true, all_ranked, k) * 100:.2f}%   (chance: {chance:.1f}%)")

print("\nPER-PROGRAM RESULTS (top-1)")
print(classification_report(all_true, all_pred, labels=classes, zero_division=0))



def evaluate(alpha, weight, var_smoothing):
    rskf = RepeatedStratifiedKFold(
        n_splits=n_splits, n_repeats=N_REPEATS, random_state=RANDOM_STATE
    )
    t1, t3, t5 = [], [], []
    for tr, te in rskf.split(X_numeric, y):
        m = MixedNaiveBayes(alpha, weight, var_smoothing)
        m.fit(X_numeric[tr], X_strand[tr], y[tr])
        ranked = m.predict_top_k(X_numeric[te], X_strand[te], k=5)
        truth = y[te]
        t1.append(np.mean(ranked[:, 0] == truth))
        t3.append(top_k_hit(truth, ranked, 3))
        t5.append(top_k_hit(truth, ranked, 5))
    return (np.mean(t1), np.std(t1), np.mean(t3), np.mean(t5))


configs = {
    "No strand (weight 0)":        (1.0, 0.0, 1e-9),
    "Strand, standard (w=1, a=1)": (1.0, 1.0, 1e-9),
    "Your setting (w=3, a=0.001)": (ALPHA, STRAND_WEIGHT, VAR_SMOOTHING),
}

print("=" * 85)
print(f"COMPARISON ({N_REPEATS} repeats x {n_splits} folds)")
print("=" * 85)
for name, (a, w, v) in configs.items():
    t1, sd, t3, t5 = evaluate(a, w, v)
    print(f"{name:32s} top1 {t1 * 100:5.1f}% (±{sd * 100:.1f})   "
          f"top3 {t3 * 100:5.1f}%   top5 {t5 * 100:5.1f}%")


final_model = MixedNaiveBayes(ALPHA, STRAND_WEIGHT, VAR_SMOOTHING)
final_model.fit(X_numeric, X_strand, y)

joblib.dump(final_model, MODEL_PATH)

print("\n" + "=" * 85)
print("FINAL MODEL SAVED")
print("=" * 85)
print(f"Model file: {MODEL_PATH}")
print(f"Training records: {len(df)}")
print(f"Programs the model can recommend: {list(final_model.classes_)}")


loaded = joblib.load(MODEL_PATH)
print("\nExample (first student in the data):")
print("Actual program:", y[0])
for program, prob in loaded.recommend(X_numeric[0], X_strand[0], k=5):
    print(f"  {program:45s} {prob * 100:5.1f}%")

print("\nExperiment completed!")