function nonNegativeInteger(value, field) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0) throw new RangeError(field + " must be a non-negative integer");
  return number;
}
function calculateCapacity(input = {}) {
  const { seats, applications, offers = 0 } = input;
  const shortlisted = input.shortlisted == null ? offers : input.shortlisted;
  const values = {
    seats: nonNegativeInteger(seats, "seats"),
    applications: nonNegativeInteger(applications, "applications"),
    shortlisted: nonNegativeInteger(shortlisted, "shortlisted"),
    offers: nonNegativeInteger(offers, "offers")
  };
  if (values.shortlisted > values.applications || values.offers > values.shortlisted) {
    throw new RangeError("Pipeline counts exceed preceding stage");
  }
  const seatsRemaining = Math.max(0, values.seats - values.offers);
  return { ...values, seatsRemaining,
    applicationsPerSeat: values.seats ? Math.round(values.applications / values.seats * 100) / 100 : null,
    filled: values.offers >= values.seats,
    fillPercent: values.seats ? Math.min(100, Math.round(values.offers / values.seats * 100)) : 0,
    shortlistRate: values.applications ? Math.round(values.shortlisted / values.applications * 100) : 0,
    offerRate: values.shortlisted ? Math.round(values.offers / values.shortlisted * 100) : 0
  };
}
function compareDriveCapacity(drives = []) {
  return drives.map(drive => ({ ...drive, capacity: calculateCapacity(drive) }))
    .sort((a, b) => b.capacity.fillPercent - a.capacity.fillPercent);
}
module.exports = { calculateCapacity, compareDriveCapacity, nonNegativeInteger };
