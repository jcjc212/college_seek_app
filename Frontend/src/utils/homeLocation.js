import { useState, useCallback } from "react";

const KEY = "collegeSeekHomeLocation";

export default function useHomeLocation() {
  const [home, setHomeState] = useState(() => {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const setHome = useCallback((value) => {
    setHomeState(value);
    try {
      if (value) localStorage.setItem(KEY, JSON.stringify(value));
      else localStorage.removeItem(KEY);
    } catch {

    }
  }, []);

  return [home, setHome];
}