// node --test test/
import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { onRequestPost } from "../functions/run.js";

// What the live call asks for, and how its reply is read. A fake KV and a fake
// endpoint, like the spend guard tests: no key, no network, no money.
// AUDIT is the step used because it touches neither SerpApi nor name.com.

let sent, reply, realFetch;
beforeEach(() => {
  sent = null;
  realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    sent = JSON.parse(init.body);
    return new Response(JSON.stringify(reply), { status: 200 });
  };
});
afterEach(() => { globalThis.fetch = realFetch; });

const run = async () => {
  const store = new Map();
  const env = { ANTHROPIC_API_KEY: "test", MARKET_CACHE: { get: async (k) => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); } } };
  return (await onRequestPost({
    request: new Request("https://fleetcommand-2u0.pages.dev/run", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ step: "audit", prior: "" }),
    }),
    env,
  })).json();
};

const THINKING = { type: "thinking", thinking: "", signature: "sig" };

// The pin moves on purpose: when a newer Sonnet ships, functions/run.js and
// this id change together.
test("the live call names the pinned model, says its effort out loud, and stays inside the cap the spend guard counts on", async () => {
  reply = { stop_reason: "end_turn", content: [{ type: "text", text: "LIVE OUTPUT" }] };
  const out = await run();
  assert.equal(out.mode, "live");
  assert.equal(sent.model, "claude-sonnet-5-6");
  // Effort is said out loud, and it is medium, measured on 2026-12-28: at high
  // this call was cut off at the 500 token cap in six runs of six, thinking
  // having used 257 to 399 of them. At medium none of six was cut off.
  assert.deepEqual(sent.output_config, { effort: "medium" });
  // "At most about one cent a call" is arithmetic on this number. Thinking is
  // billed as output and counted inside it, so the ceiling holds as long as
  // this does.
  assert.equal(sent.max_tokens, 500);
  // What this model line answers with a 400: thinking turned off or given a
  // budget, sampling parameters, a forced tool choice.
  assert.ok(sent.thinking === undefined || sent.thinking.type === "adaptive");
  assert.ok(sent.tool_choice === undefined || ["auto", "none"].includes(sent.tool_choice.type));
  for (const k of ["temperature", "top_p", "top_k"]) assert.equal(k in sent, false, `${k} is rejected by this model`);
});

test("a reply that opens with thinking blocks is read by block type", async () => {
  reply = { stop_reason: "end_turn", content: [THINKING, { type: "text", text: "Findings, ranked." }, THINKING, { type: "text", text: " Dead order route: high." }] };
  const out = await run();
  assert.equal(out.mode, "live");
  assert.equal(out.output, "Findings, ranked. Dead order route: high.");
});

test("an answer cut off at the cap, or declined, is served as the recorded run and says so, even when text came back", async () => {
  // A turn that runs out of room is still a 200, and what text there is stops
  // mid sentence. Half an answer must never sit under a live chip.
  for (const stop_reason of ["max_tokens", "refusal"]) {
    reply = { stop_reason, content: [THINKING, { type: "text", text: "HALF AN ANSWER THAT STOPS MID SENT" }] };
    const out = await run();
    assert.equal(out.mode, "replay", stop_reason);
    assert.match(out.note, /live call failed/);
    assert.ok(!out.output.includes("HALF AN ANSWER"), "the cut off text was shown");
    assert.match(out.output, /^Findings, ranked\./);
  }
});

test("a live call that comes back with no answer is served as the recorded run and says so, never as live", async () => {
  // Thinking can use up the whole of max_tokens and leave no text at all.
  for (const content of [[THINKING], []]) {
    reply = { stop_reason: "max_tokens", content };
    const out = await run();
    assert.equal(out.mode, "replay", "recorded text must never sit under a live chip");
    assert.match(out.note, /live call failed/);
    assert.match(out.output, /^Findings, ranked\./);
  }
});
