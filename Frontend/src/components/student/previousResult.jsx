import { useState } from "react";
import { Link } from "react-router-dom";
import {
  getResultHistory,
  removeResultFromHistory,
} from "./assessmentHistory";

function PreviousResults({ currentId }) {
  const [items, setItems] = useState(() => getResultHistory());
  const others = items.filter((item) => item.resultId !== currentId);

  if (others.length === 0) return null;

  const handleRemove = (id) => {
    removeResultFromHistory(id);
    setItems(getResultHistory());
  };

  return (
    <div className="mt-3">
      <p className= "mb-1">Your other results on this device</p>
      <ul className="mb-0 small">
        {others.map((item) => (
          <li
            key={item.resultId}
            className="d-flex justify-content-between align-items-center gap-2 py-1"
          >
            <Link to={`/results/${item.resultId}`}>
              {item.resultId} ·{" "}
              {new Date(item.createdAt).toLocaleDateString("en-PH", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </Link>
            <button
              type="button"
              className="btn btn-sm btn-link p-0"
              onClick={() => handleRemove(item.resultId)}
              title="Remove from this list (the result is not deleted)"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default PreviousResults;