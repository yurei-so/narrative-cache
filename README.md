# Narrative Cache

Research prototype for retaining causal state in interactive fiction when earlier turns leave model context. This first slice is local and manually seeded; it does not alter an AI Dungeon adventure.

**Status: paused experimental draft.** A separate counter smoke test was observed in a disposable AI Dungeon adventure, including a Front Memory marker in the next model context. The cache code in this repository has not been installed or verified there. It is not production ready.

Each record separates an action, observed outcome, conditions, and who knows it. A failed attempt is evidence under those conditions, not a permanent rule. Status distinguishes observations from beliefs or hypotheses; source identifies provenance; supersession preserves history.

`src/compile.js` produces a deterministic, character-limited note from manually seeded records. It does not extract facts from prose or estimate exact tokens. Run `node examples/manual-seed.js` for an example.

## AI Dungeon boundary

The [official scripting reference](https://help.aidungeon.com/scripting) documents `onInput`, `onModelContext`, `onOutput`, persistent script `state`, and `state.memory.frontMemory`. An `onOutput` memory update affects the next action. `info.maxChars` is an estimated character limit, not a tokenizer. Attached scripts have separate state but shared memory changes in list order. Each hook has a 16 MB memory and 2-second execution limit.

An adapter should own only a delimited portion of `frontMemory`, preserve other scripts' content, and avoid writing when ownership is unclear. The disposable prototype below has not been validated in a live adventure. Persistence, injection order, and the actual inspected model context still need verification for this version. Automatic semantic extraction remains an open hypothesis.

## Playable test script

`aidungeon/output-playable-prototype.js` is a single Output-tab script for the disposable Narrative Test scenario. It seeds one event visible in that test story: the fox-girl ate crackers and drank milk after Dr. Patel brought them. It then injects a bounded, delimited continuity note on the next turn. It counts recent player actions mentioning soup, crackers, or milk, but labels their outcomes **unknown**; it does not read meaning from model prose. Replace the old counter script with this one in the test scenario only. The marker preserves unrelated front-memory text if there is room; if the marker is malformed or the result exceeds its cap, the script leaves memory unchanged. This is not ready for another story.

To try it, take one turn in Narrative Test, then inspect the next turn's complete model context for `[NC1 BEGIN]`. Ask or act around the food scene and compare what the story does with the note present. A good response is an observation, not proof that the cache caused it; use a comparable unmodified run later. Retry/reload behavior and script ordering remain unverified.

## Next experiments

1. Preserve the observed counter smoke-test result as a narrow API check; repeat it only if the scripting surface changes.
2. Manually seed causal records, compile under a conservative character cap, and inspect the resulting context for truncation and script collisions.
3. Explore output annotations only after handling malformed, absent, and contradictory data and preventing metadata leaks into prose.
4. Replay scenes with and without the cache to measure repeated approaches, contradictions, and retention after context eviction.
