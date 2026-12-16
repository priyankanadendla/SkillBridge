const AUDITED_FIELDS = Object.freeze(["status", "cover_note", "opportunity_id"]);
function diffApplication(before = {}, after = {}, fields = AUDITED_FIELDS) {
  return fields.flatMap(field => {
    const oldValue = before[field] ?? null;
    const newValue = after[field] ?? null;
    return oldValue === newValue ? [] : [{ field, oldValue, newValue }];
  });
}
function buildAuditRecord({ entityId, actorId, action, before = {}, after = {}, at = new Date().toISOString() } = {}) {
  const id = Number(entityId);
  const actor = Number(actorId);
  if (!Number.isSafeInteger(id) || id <= 0) throw new TypeError("entityId must be a positive integer");
  if (!Number.isSafeInteger(actor) || actor <= 0) throw new TypeError("actorId must be a positive integer");
  const timestamp = new Date(at);
  if (Number.isNaN(timestamp.getTime())) throw new TypeError("audit timestamp must be valid");
  const event = String(action || "").trim();
  if (!event) throw new TypeError("audit action is required");
  return { entityType: "application", entityId: id, actorId: actor,
    action: event, changes: diffApplication(before, after), occurredAt: timestamp.toISOString() };
}
function hasSensitiveChange(changes = []) {
  return changes.some(change => ["password", "password_hash", "token"].includes(change.field));
}
module.exports = { diffApplication, buildAuditRecord, hasSensitiveChange, AUDITED_FIELDS };
