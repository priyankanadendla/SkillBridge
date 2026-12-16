function validateCapacity(value) {
  const capacity = Number(value);
  if (!Number.isInteger(capacity) || capacity < 0 || capacity > 100000) {
    throw new RangeError("Drive capacity must be an integer from 0 to 100000.");
  }
  return capacity;
}
function allocateCandidates(candidates = [], capacity) {
  if (!Array.isArray(candidates)) throw new TypeError("Candidates must be an array.");
  const seats = validateCapacity(capacity);
  const seen = new Set();
  const unique = [];
  for (const candidate of candidates) {
    const id = String(candidate?.id ?? "").trim();
    if (!id || seen.has(id)) continue;
    seen.add(id);
    unique.push(candidate);
  }
  const ranked = unique.map((candidate, index) => ({ candidate, index,
    priority: Number.isFinite(Number(candidate.priority)) ? Number(candidate.priority) : 0 }))
    .sort((a, b) => b.priority - a.priority || a.index - b.index);
  const allocated = ranked.slice(0, seats).map(item => item.candidate);
  const waitlisted = ranked.slice(seats).map(item => item.candidate);
  return { allocated, waitlisted, seatsUsed: allocated.length, seatsRemaining: seats - allocated.length,
    utilizationPercent: seats ? Math.round(allocated.length / seats * 100) : 0 };
}
function estimateAdditionalSeats(currentApplications, expectedConversionRate) {
  const applications = Number(currentApplications);
  const conversion = Number(expectedConversionRate);
  if (!Number.isFinite(applications) || applications < 0 || !Number.isFinite(conversion) || conversion <= 0 || conversion > 100) {
    throw new RangeError("Applications and conversion rate are invalid.");
  }
  return Math.ceil(applications * conversion / 100);
}
module.exports = { validateCapacity, allocateCandidates, estimateAdditionalSeats };
