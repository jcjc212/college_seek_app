import { useState, useCallback } from "react";

const KEY = "collegeSeekSchoolLocation";

export default function SchoolLocation() {
  const [school, setSchoolState] = useState(() => {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const setSchool = useCallback((value) => {
    setSchoolState(value);
    try {
      if (value) localStorage.setItem(KEY, JSON.stringify(value));
      else localStorage.removeItem(KEY);
    } catch {

    }
  }, []);

  return [school, setSchool];
}