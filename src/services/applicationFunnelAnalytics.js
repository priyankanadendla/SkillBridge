const ORDER = Object.freeze(["Applied", "Under Review", "Shortlisted", "Selected"]);
function buildApplicationFunnel(rows = []) {
  if (!Array.isArray(rows)) throw new TypeError("Application records must be an array.");
  const counts = Object.fromEntries([...ORDER, "Rejected"].map(status => [status, 0]));
  for (const row of rows) if (Object.hasOwn(counts, row.status)) counts[row.status] += 1;
  const total = rows.length;
  const stages = ORDER.map((status, index) => {
    const count = ORDER.slice(index).reduce((sum, key) => sum + counts[key], 0);
    return { status, count, conversionPercent: total ? Math.round(count / total * 10000) / 100 : 0 };
  });
  return { total, counts, stages,
    selectedRate: total ? Math.round(counts.Selected / total * 10000) / 100 : 0,
    rejectedRate: total ? Math.round(counts.Rejected / total * 10000) / 100 : 0 };
}
module.exports = { ORDER, buildApplicationFunnel };
