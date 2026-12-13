export const Storage_Key = "collegeSeekAssessmentDraft_v2";
export const Legacy_Storage_Key = "collegeSeekAssessmentDraft";

export function clearAssessmentDraft() {
  try {
    localStorage.removeItem(Sto);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch (error) {
    console.error("Unable to clear assessment draft:", error);
  }
}