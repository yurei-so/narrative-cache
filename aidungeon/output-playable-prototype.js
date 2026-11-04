// Paste into the Output tab of the disposable Narrative Test scenario.
// This is a deliberately small, manually seeded cache. It never guesses outcomes.
const modifier = (text) => {
  const begin = '[NC1 BEGIN]';
  const end = '[NC1 END]';
  const seeded = {
    version: 1,
    source: 'manual seed from Narrative Test story',
    status: 'observed-in-story',
    actor: 'fox-girl',
    action: 'eating crackers and drinking milk',
    outcome: 'she eagerly ate the crackers and drank the milk',
    conditions: 'Dr. Patel brought them to her bedside',
    knownBy: ['fox-girl', 'Dr. Patel']
  };

  if (!state.narrativeCache || state.narrativeCache.version !== 1) {
    state.narrativeCache = { version: 1, events: [seeded], attempts: [], lastActionCount: -1 };
  }
  const cache = state.narrativeCache;
  const count = info && Number.isInteger(info.actionCount) ? info.actionCount : -1;
  if (count >= 0 && count < cache.lastActionCount) {
    // Undo can move the action count backward. Drop only derived attempt records.
    cache.attempts = cache.attempts.filter(item => item.actionCount <= count);
  }
  if (count >= 0 && !cache.attempts.some(item => item.actionCount === count)) {
    const actions = Array.isArray(history) ? history : [];
    const recent = actions.slice().reverse().find(item => item &&
      (item.type === 'do' || item.type === 'say' || item.type === 'story'));
    if (recent && /\b(soup|crackers|milk)\b/i.test(recent.text || '')) {
      cache.attempts.push({ actionCount: count, action: String(recent.text).slice(0, 120),
        outcome: 'unknown; output was not semantically interpreted' });
      cache.attempts = cache.attempts.slice(-4);
    }
  }
  cache.lastActionCount = count;

  const event = cache.events[0];
  const lines = [
    'Story continuity note. Preserve the distinction between known outcomes and open possibilities.',
    `${event.status} (${event.source}): ${event.actor} tried ${event.action}; ${event.outcome}; under ${event.conditions}. Known by ${event.knownBy.join(', ')}.`,
    `Recent player actions mentioning food: ${cache.attempts.length}. Their outcomes are unknown to this cache. Do not claim an approach always works or fails.`
  ];
  const note = `${begin}\n${lines.join('\n')}\n${end}`;
  if (note.length > 600) return { text };

  state.memory = state.memory || {};
  let prior = typeof state.memory.frontMemory === 'string' ? state.memory.frontMemory : '';
  const start = prior.indexOf(begin);
  const finish = start < 0 ? -1 : prior.indexOf(end, start + begin.length);
  if (start >= 0 && finish < 0) return { text }; // malformed ownership marker: do not overwrite
  if (start >= 0) prior = (prior.slice(0, start) + prior.slice(finish + end.length)).trim();
  const next = prior ? `${prior}\n${note}` : note;
  if (next.length <= 1000) state.memory.frontMemory = next;
  return { text };
};

modifier(text);
