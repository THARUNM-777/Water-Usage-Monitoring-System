/**
 * @fileoverview Water consumption analytics aggregation service calculated from stored SQLite records.
 * Owner: Member 4 — Analytics Developer
 */
const { queryAll } = require('../database/db');

const ALL_CATEGORIES = ['Kitchen', 'Bathroom', 'Garden', 'Washing', 'Other'];

/**
 * Helper to return YYYY-MM-DD key offset by days in UTC.
 * @param {number} daysOffset
 * @returns {string}
 */
function getDateKey(daysOffset = 0) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysOffset);
  return d.toISOString().slice(0, 10);
}

/**
 * Compute daily consumption series and summary stats over the past N days (default 14).
 * @param {number} [days=14]
 */
function getDailyAnalytics(days = 14) {
  const safeDays = Math.min(90, Math.max(1, Number(days) || 14));
  const startKey = getDateKey(-(safeDays - 1));
  const endKey = getDateKey(0);

  const rows = queryAll(
    `SELECT substr(recorded_at, 1, 10) AS date,
            COALESCE(SUM(amount_litres), 0) AS totalLitres,
            COUNT(*) AS recordCount
     FROM usage_records
     WHERE substr(recorded_at, 1, 10) >= ? AND substr(recorded_at, 1, 10) <= ?
     GROUP BY substr(recorded_at, 1, 10)
     ORDER BY date ASC`,
    [startKey, endKey]
  );

  const rowMap = new Map(rows.map((r) => [r.date, r]));
  const series = [];

  for (let i = -(safeDays - 1); i <= 0; i += 1) {
    const key = getDateKey(i);
    const match = rowMap.get(key);
    const total = match ? Math.round(Number(match.totalLitres) * 100) / 100 : 0;
    const d = new Date(`${key}T00:00:00.000Z`);
    series.push({
      date: key,
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
      totalLitres: total,
      recordCount: match ? Number(match.recordCount) : 0,
    });
  }

  const totalLitres = series.reduce((sum, item) => sum + item.totalLitres, 0);
  const averageDailyLitres = Math.round((totalLitres / series.length) * 100) / 100;

  let highestDay = null;
  for (const item of series) {
    if (!highestDay || item.totalLitres > highestDay.totalLitres) {
      highestDay = item;
    }
  }

  return {
    days: safeDays,
    series,
    summary: {
      totalLitres: Math.round(totalLitres * 100) / 100,
      averageDailyLitres,
      highestDay: highestDay && highestDay.totalLitres > 0 ? highestDay : null,
    },
  };
}

/**
 * Compute weekly consumption grouped by ISO week (last N weeks, default 8).
 * @param {number} [weeks=8]
 */
function getWeeklyAnalytics(weeks = 8) {
  const safeWeeks = Math.min(52, Math.max(1, Number(weeks) || 8));
  const startKey = getDateKey(-(safeWeeks * 7 - 1));

  const rows = queryAll(
    `SELECT strftime('%Y-W%W', substr(recorded_at, 1, 10)) AS weekKey,
            MIN(substr(recorded_at, 1, 10)) AS weekStart,
            COALESCE(SUM(amount_litres), 0) AS totalLitres,
            COUNT(*) AS recordCount
     FROM usage_records
     WHERE substr(recorded_at, 1, 10) >= ?
     GROUP BY weekKey
     ORDER BY weekKey ASC`,
    [startKey]
  );

  const series = rows.map((row) => ({
    weekKey: row.weekKey,
    label: row.weekStart,
    totalLitres: Math.round(Number(row.totalLitres) * 100) / 100,
    recordCount: Number(row.recordCount),
  }));

  const totalLitres = series.reduce((sum, item) => sum + item.totalLitres, 0);
  const averageWeeklyLitres =
    series.length > 0 ? Math.round((totalLitres / series.length) * 100) / 100 : 0;

  return {
    weeks: safeWeeks,
    series,
    summary: {
      totalLitres: Math.round(totalLitres * 100) / 100,
      averageWeeklyLitres,
    },
  };
}

/**
 * Compute monthly consumption grouped by YYYY-MM (last N months, default 6).
 * @param {number} [months=6]
 */
function getMonthlyAnalytics(months = 6) {
  const safeMonths = Math.min(24, Math.max(1, Number(months) || 6));

  const rows = queryAll(
    `SELECT substr(recorded_at, 1, 7) AS monthKey,
            COALESCE(SUM(amount_litres), 0) AS totalLitres,
            COUNT(*) AS recordCount
     FROM usage_records
     GROUP BY monthKey
     ORDER BY monthKey DESC
     LIMIT ?`,
    [safeMonths]
  );

  const series = rows.reverse().map((row) => {
    const [year, month] = row.monthKey.split('-');
    const dt = new Date(Date.UTC(Number(year), Number(month) - 1, 1));
    return {
      monthKey: row.monthKey,
      label: dt.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }),
      totalLitres: Math.round(Number(row.totalLitres) * 100) / 100,
      recordCount: Number(row.recordCount),
    };
  });

  const totalLitres = series.reduce((sum, item) => sum + item.totalLitres, 0);
  const averageMonthlyLitres =
    series.length > 0 ? Math.round((totalLitres / series.length) * 100) / 100 : 0;

  return {
    months: safeMonths,
    series,
    summary: {
      totalLitres: Math.round(totalLitres * 100) / 100,
      averageMonthlyLitres,
    },
  };
}

/**
 * Compute consumption breakdown across all five water usage categories.
 */
function getCategoryBreakdown() {
  const rows = queryAll(
    `SELECT category,
            COALESCE(SUM(amount_litres), 0) AS totalLitres,
            COUNT(*) AS recordCount
     FROM usage_records
     GROUP BY category`
  );

  const rowMap = new Map(rows.map((r) => [r.category, r]));
  const grandTotal = rows.reduce((sum, r) => sum + Number(r.totalLitres), 0);

  const categories = ALL_CATEGORIES.map((category) => {
    const match = rowMap.get(category);
    const totalLitres = match ? Math.round(Number(match.totalLitres) * 100) / 100 : 0;
    const percentage =
      grandTotal > 0 ? Math.round((totalLitres / grandTotal) * 1000) / 10 : 0;
    return {
      category,
      totalLitres,
      recordCount: match ? Number(match.recordCount) : 0,
      percentage,
    };
  });

  return {
    totalLitres: Math.round(grandTotal * 100) / 100,
    categories,
  };
}

module.exports = {
  getDailyAnalytics,
  getWeeklyAnalytics,
  getMonthlyAnalytics,
  getCategoryBreakdown,
};
