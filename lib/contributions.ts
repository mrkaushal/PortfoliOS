/**
 * Daily GitHub contribution counts for the chart on /github, fetched at build
 * time (and refreshed by ISR). GitHub's own API needs a token for this, so it
 * uses the public github-contributions-api.
 */
export interface Contributions {
  /** Date of the first entry in `counts`, YYYY-MM-DD. */
  start: string;
  /** One number per day, ending today. */
  counts: number[];
}

export const DAY = 86_400_000;

export const fetchContributions = async (username: string, timeZone: string): Promise<Contributions | null> => {
  try {
    const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${username}`, {
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return null;
    const data: { contributions: { date: string; count: number }[] } = await res.json();
    // The API also lists the rest of this year, so stop at today (en-CA gives YYYY-MM-DD).
    const today = new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date());
    const days = data.contributions.filter((d) => d.date <= today).sort((a, b) => a.date.localeCompare(b.date));
    return days.length ? { start: days[0].date, counts: days.map((d) => d.count) } : null;
  } catch (error) {
    console.error('Failed to fetch contributions:', error);
    return null;
  }
};
