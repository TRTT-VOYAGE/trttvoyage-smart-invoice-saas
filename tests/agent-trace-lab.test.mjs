import test from "node:test";
import assert from "node:assert/strict";
import { parseTraceText, normalizeEvent, redactValue, summarizeTrace, exportRecords } from "../agent-trace-lab.mjs";

test("parses a JSON array and normalizes common trace fields", () => {
  const events = parseTraceText(JSON.stringify([{type:"tool",tool_name:"search",status:"ok",duration_ms:25,input_tokens:4,output_tokens:6}]));
  assert.equal(events.length, 1);
  assert.equal(events[0].name, "search");
  assert.equal(events[0].totalTokens, 10);
  assert.equal(events[0].toolEvent, true);
});

test("parses newline-delimited JSON", () => {
  const events = parseTraceText('{"name":"a"}\n{"name":"b"}');
  assert.equal(events.length, 2);
  assert.equal(events[1].name, "b");
});

test("rejects malformed JSONL with a line number", () => {
  assert.throws(() => parseTraceText('{"name":"ok"}\nnot-json'), /line 2/);
});

test("rejects non-object events", () => {
  assert.throws(() => normalizeEvent("bad"), /JSON object/);
});

test("redacts sensitive keys and common bearer/API token strings", () => {
  const clean = redactValue({ api_key:"secret-value", headers:{ authorization:"Bearer abc.def.ghi" }, note:"token sk-abcdefghijklmnop" });
  assert.equal(clean.api_key, "[REDACTED]");
  assert.match(clean.headers.authorization, /\[REDACTED\]/);
  assert.match(clean.note, /\[REDACTED\]/);
});

test("summarizes only reported values and counts failures", () => {
  const events = parseTraceText(JSON.stringify([
    {type:"tool",status:"ok",duration_ms:10,total_tokens:3,cost_usd:0.02,run_id:"r1"},
    {type:"tool",status:"error",duration_ms:30,total_tokens:5,cost_usd:0.03,run_id:"r1"},
    {type:"llm",status:"ok",run_id:"r2"}
  ]));
  const summary = summarizeTrace(events);
  assert.equal(summary.eventCount, 3);
  assert.equal(summary.failures, 1);
  assert.equal(summary.toolEvents, 2);
  assert.equal(summary.distinctRuns, 2);
  assert.equal(summary.totalDurationMs, 40);
  assert.equal(summary.totalTokens, 8);
  assert.equal(summary.reportedCostUsd, 0.05);
});

test("exports redacted originals without changing normalized input", () => {
  const events = parseTraceText(JSON.stringify([{api_key:"do-not-export",name:"ok"}]));
  assert.equal(exportRecords(events, true)[0].api_key, "[REDACTED]");
  assert.equal(events[0].raw.api_key, "do-not-export");
});
