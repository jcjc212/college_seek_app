export const Storage_Key = "collegeSeekAssessmentDraft_v2";
export const Legacy_Storage_Key = "collegeSeekAssessmentDraft";

export function clearAssessmentDraft() {
  try {
    localStorage.removeItem(Storage_Key);
    localStorage.removeItem(Legacy_Storage_Key);
  } catch (error) {
    console.error("Unable to clear assessment draft:", error);
  }
}
