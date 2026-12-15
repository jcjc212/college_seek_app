const History_Key = "collegeSeekResultHistory";
const Max_Items = 20;

export function getResultHistory() {
  try {
    const raw = localStorage.getItem(History_Key);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function addResultToHistory(resultId) {
  if (!resultId) return;
  try {
    const rest = getResultHistory().filter((item) => item.resultId !== resultId);
    const next = [{ resultId, createdAt: new Date().toISOString() }, ...rest];
    localStorage.setItem(History_Key, JSON.stringify(next.slice(0, Max_Items)));
  } catch {

  }
}

export function removeResultFromHistory(resultId) {
  try {
    const next = getResultHistory().filter((item) => item.resultId !== resultId);
    localStorage.setItem(History_Key, JSON.stringify(next));
  } catch {
  
  }
}