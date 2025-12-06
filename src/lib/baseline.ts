interface AgeBaseline {
  minWakeWindow: number; // minutes
  maxWakeWindow: number; // minutes
  targetNap: number;     // minutes
  napsPerDay: number;
}

export const getBaseline = (ageInMonths: number): AgeBaseline => {
  if (ageInMonths < 3) return { minWakeWindow: 45, maxWakeWindow: 90, targetNap: 120, napsPerDay: 5 };
  if (ageInMonths < 6) return { minWakeWindow: 90, maxWakeWindow: 150, targetNap: 90, napsPerDay: 3 };
  if (ageInMonths < 12) return { minWakeWindow: 120, maxWakeWindow: 210, targetNap: 90, napsPerDay: 2 };
  return { minWakeWindow: 240, maxWakeWindow: 360, targetNap: 90, napsPerDay: 1 };
};