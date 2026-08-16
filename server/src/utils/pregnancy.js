const MS_PER_DAY = 24 * 60 * 60 * 1000;
const GESTATION_DAYS = 280;

function calculateDueDate(lastMenstrualDate) {
  if (!lastMenstrualDate) return null;
  const lmp = new Date(lastMenstrualDate);
  return new Date(lmp.getTime() + GESTATION_DAYS * MS_PER_DAY);
}

function calculateCurrentWeek(lastMenstrualDate, atDate = new Date()) {
  if (!lastMenstrualDate) return 0;
  const lmp = new Date(lastMenstrualDate);
  const diffDays = Math.floor((new Date(atDate).getTime() - lmp.getTime()) / MS_PER_DAY);
  const week = Math.floor(diffDays / 7);
  if (week < 0) return 0;
  if (week > 42) return 42;
  return week;
}

function trimesterForWeek(week) {
  if (week <= 13) return 1;
  if (week <= 27) return 2;
  return 3;
}

module.exports = { calculateDueDate, calculateCurrentWeek, trimesterForWeek };
