import { useEffect, useState } from "react";

const STORAGE_KEY = "musician-tools-current-score";

function isValidScore(value) {
  return (
    value &&
    typeof value === "object" &&
    Array.isArray(value.rows) &&
    value.rows.every((row) => row && Array.isArray(row.cells))
  );
}

function readStoredScore(createFallbackScore) {
  try {
    const storedValue = window.localStorage.getItem(STORAGE_KEY);

    if (!storedValue) {
      return createFallbackScore();
    }

    const parsedScore = JSON.parse(storedValue);

    if (!isValidScore(parsedScore)) {
      return createFallbackScore();
    }

    return parsedScore;
  } catch (error) {
    console.error("Failed to load local score.", error);
    return createFallbackScore();
  }
}

export function useLocalAutosave(createFallbackScore) {
  const [score, setScore] = useState(() => readStoredScore(createFallbackScore));

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(score));
    } catch (error) {
      console.error("Failed to save local score.", error);
    }
  }, [score]);

  return [score, setScore];
}

export { STORAGE_KEY };
