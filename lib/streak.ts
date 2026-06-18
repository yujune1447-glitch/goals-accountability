export function calculateStreak(checkIns: { created_at: string }[], frequency: string): number {
  if (!checkIns || checkIns.length === 0) return 0;

  const dates = checkIns.map((c) => {
    const d = new Date(c.created_at);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  });

  const uniqueDates = [...new Set(dates)].sort((a, b) => b - a);

  const today = new Date();
  const todayTime = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const gap = frequency === "weekly" ? 7 : 1;
  const msPerDay = 86400000;

  let streak = 0;
  let expected = todayTime;

  for (const date of uniqueDates) {
    if (date === expected || date === expected - msPerDay) {
      streak++;
      expected = date - gap * msPerDay;
    } else {
      break;
    }
  }

  return streak;
}
