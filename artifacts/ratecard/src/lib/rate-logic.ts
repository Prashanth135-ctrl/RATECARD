export const CALCULATE_RATES = (
  niche: string,
  experience: string,
  market: string
) => {
  const baseRates: Record<string, number> = {
    design: 85,
    dev: 100,
    writing: 65,
    video: 90,
    marketing: 75,
  };

  const expMultipliers: Record<string, number> = {
    "0-2": 0.7,
    "3-5": 1.0,
    "6-10": 1.35,
    "10+": 1.7,
  };

  const marketMultipliers: Record<string, number> = {
    "US": 1.0,
    "UK": 0.85,
    "EU": 0.8,
    "Asia": 0.55,
    "Other": 0.65,
  };

  const base = baseRates[niche] || 80;
  const exp = expMultipliers[experience] || 1.0;
  const mkt = marketMultipliers[market] || 1.0;

  const mid = Math.round(base * exp * mkt);
  const low = Math.round(mid * 0.8);
  const high = Math.round(mid * 1.25);

  return {
    hourlyLow: low,
    hourlyMid: mid,
    hourlyHigh: high,
    projectMinimumLow: low * 10,
    projectMinimumMid: mid * 10,
    projectMinimumHigh: high * 10,
    retainerLow: low * 40,
    retainerMid: mid * 40,
    retainerHigh: high * 40,
  };
};
