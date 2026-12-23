import numpy as np
from sklearn.naive_bayes import GaussianNB


class MixedNaiveBayes:

    def __init__(self, alpha=0.001, strand_weight=3.0, var_smoothing=1e-9):
        self.alpha = alpha
        self.strand_weight = strand_weight
        self.var_smoothing = var_smoothing

    def fit(self, X_numeric, X_strand, y):
        X_numeric = np.asarray(X_numeric, dtype=float) # for grades and RIASEC scores
        X_strand = np.asarray(X_strand).astype(str) # for strand
        y = np.asarray(y).astype(str) # for target program

        # Gaussian
        self.gaussian_nb_ = GaussianNB(var_smoothing=self.var_smoothing)
        self.gaussian_nb_.fit(X_numeric, y)
        self.classes_ = self.gaussian_nb_.classes_
        self.strands_ = np.unique(X_strand)

        # Categorical
        n_strands = len(self.strands_)
        self.strand_log_prob_ = []
        self.unseen_log_prob_ = []
        for program in self.classes_:
            strands_in_program = X_strand[y == program] # extracts the strand per program
            # smoothed strand probability
            denominator = len(strands_in_program) + self.alpha * n_strands
            table = {
                strand: np.log((np.sum(strands_in_program == strand) + self.alpha) / denominator)
                for strand in self.strands_
            }
            self.strand_log_prob_.append(table)
            self.unseen_log_prob_.append(np.log(self.alpha / denominator))
        return self

    def _numeric_log_scores(self, X_numeric):
        gnb = self.gaussian_nb_
        if hasattr(gnb, "predict_joint_log_proba"):     
            return gnb.predict_joint_log_proba(X_numeric)
        return gnb._joint_log_likelihood(X_numeric)     

    def predict_log_scores(self, X_numeric, X_strand):
        X_numeric = np.asarray(X_numeric, dtype=float)
        X_strand = np.asarray(X_strand).astype(str)

        scores = self._numeric_log_scores(X_numeric)
        if self.strand_weight:
            strand_scores = np.zeros_like(scores)
            for j, (table, unseen) in enumerate(
                zip(self.strand_log_prob_, self.unseen_log_prob_)
            ):
                strand_scores[:, j] = [table.get(s, unseen) for s in X_strand]
            scores = scores + self.strand_weight * strand_scores #hybrid score fusion
        return scores

    def predict_proba(self, X_numeric, X_strand):
        scores = self.predict_log_scores(X_numeric, X_strand)
        scores = scores - scores.max(axis=1, keepdims=True)  
        probs = np.exp(scores)
        return probs / probs.sum(axis=1, keepdims=True)

    def predict(self, X_numeric, X_strand):
        scores = self.predict_log_scores(X_numeric, X_strand)
        return self.classes_[np.argmax(scores, axis=1)]

    def predict_top_k(self, X_numeric, X_strand, k=5):
        scores = self.predict_log_scores(X_numeric, X_strand)
        order = np.argsort(scores, axis=1)[:, ::-1]
        return self.classes_[order[:, :k]]

    def recommend(self, numeric_values, strand, k=5):
        """One student -> list of (program, probability), best first."""
        probs = self.predict_proba([numeric_values], [strand])[0]
        order = np.argsort(probs)[::-1][:k]
        return [(self.classes_[i], float(probs[i])) for i in order]