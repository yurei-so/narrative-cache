'use strict';

const SCHEMA_VERSION = 1;

function compile(records, options = {}) {
  const maxChars = options.maxChars ?? 500;
  if (!Number.isInteger(maxChars) || maxChars < 0) throw new TypeError('maxChars must be a nonnegative integer');
  const focus = new Set(options.focus || []);
  const items = (records || []).filter(record => record && record.version === SCHEMA_VERSION &&
    ['observed', 'belief', 'hypothesis'].includes(record.status) && typeof record.id === 'string' &&
    typeof record.action === 'string' && typeof record.outcome === 'string' &&
    typeof record.source === 'string');
  items.sort((a, b) => {
    const score = record => (focus.has(record.actor) ? 2 : 0) +
      (record.status === 'observed' ? 1 : 0);
    return score(b) - score(a) || String(a.id).localeCompare(String(b.id));
  });
  const lines = [];
  for (const item of items) {
    const line = `[${item.status}; source ${item.source}] ${item.actor || 'Someone'} tried ${item.action}; reported outcome: ${item.outcome}` +
      (item.conditions ? ` under ${item.conditions}` : '') +
      (item.knownBy?.length ? `; known by ${item.knownBy.join(', ')}` : '') + '.';
    if (lines.join('\n').length + (lines.length ? 1 : 0) + line.length <= maxChars) lines.push(line);
  }
  return lines.join('\n');
}

module.exports = { SCHEMA_VERSION, compile };
