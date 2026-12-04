const SECRET_KEY = /(api[_-]?key|authorization|access[_-]?token|refresh[_-]?token|password|passwd|secret|credential|private[_-]?key)/i;
const SECRET_TEXT = /(Bearer\s+)[A-Za-z0-9._~+\/-]+=*|\b(?:sk-[A-Za-z0-9_-]{12,}|gh[pousr]_[A-Za-z0-9]{20,})\b/g;

function asNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function firstValue(record, keys) {
  for (const key of keys) {
    if (record[key] !== undefined && record[key] !== null && record[key] !== "") return record[key];
  }
  return null;
}

export function normalizeEvent(record, index = 0) {
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    throw new TypeError("Each trace event must be a JSON object.");
  }
  const type = String(firstValue(record, ["type", "event_type", "eventType", "kind", "event"]) ?? "event");
  const name = String(firstValue(record, ["name", "tool_name", "toolName", "tool", "model", "operation", "span_name"]) ?? "Unnamed event");
  const statusValue = firstValue(record, ["status", "state", "outcome", "status_code", "statusCode"]);
  const hasError = Boolean(record.error || record.exception || record.error_message || record.errorMessage);
  const status = String(statusValue ?? (hasError ? "error" : "unknown"));
  const duration = asNumber(firstValue(record, ["duration_ms", "durationMs", "latency_ms", "latencyMs", "elapsed_ms"]));
  const inputTokens = asNumber(firstValue(record, ["input_tokens", "inputTokens", "prompt_tokens", "promptTokens", "tokens_in"]));
  const outputTokens = asNumber(firstValue(record, ["output_tokens", "outputTokens", "completion_tokens", "completionTokens", "tokens_out"]));
  const totalTokens = asNumber(firstValue(record, ["total_tokens", "totalTokens", "tokens"])) ?? ((inputTokens ?? 0) + (outputTokens ?? 0) || null);
  const cost = asNumber(firstValue(record, ["cost_usd", "costUsd", "estimated_cost_usd", "total_cost_usd"]));
  const traceId = String(firstValue(record, ["trace_id", "traceId", "traceID"]) ?? "—");
  const runId = String(firstValue(record, ["run_id", "runId", "session_id", "sessionId"]) ?? "—");
  const timestamp = firstValue(record, ["timestamp", "start_time", "startTime", "created_at", "createdAt"]) ?? null;
  const failed = /error|fail|timeout|cancel|exception/i.test(status) || hasError;
  const toolEvent = /tool|function/i.test(type) || Boolean(record.tool_name || record.toolName || record.tool_call_id);
  return { index, type, name, status, failed, toolEvent, duration, inputTokens, outputTokens, totalTokens, cost, traceId, runId, timestamp, raw: record };
}

function extractRecords(parsed) {
  if (Array.isArray(parsed)) return parsed;
  if (parsed && typeof parsed === "object") {
    for (const key of ["events", "spans", "records", "traces", "data"]) {
      if (Array.isArray(parsed[key])) return parsed[key];
    }
    return [parsed];
  }
  throw new TypeError("The JSON root must be an object or an array of event objects.");
}

export function parseTraceText(text) {
  if (typeof text !== "string" || !text.trim()) throw new TypeError("Trace input is empty.");
  let records;
  try {
    records = extractRecords(JSON.parse(text));
  } catch (jsonError) {
    const lines = text.split(/\r?\n/).map((line, index) => ({ line: line.trim(), number: index + 1 })).filter(item => item.line);
    if (lines.length < 2) throw new SyntaxError("Invalid JSON: " + jsonError.message);
    records = lines.map(item => {
      try { return JSON.parse(item.line); }
      catch (error) { throw new SyntaxError("Invalid JSONL at line " + item.number + ": " + error.message); }
    });
  }
  if (!records.length) throw new TypeError("No events were found in this trace.");
  if (records.length > 100000) throw new RangeError("Trace exceeds the 100,000-event safety limit.");
  return records.map((record, index) => normalizeEvent(record, index));
}

export function redactValue(value, key = "") {
  if (SECRET_KEY.test(key)) return "[REDACTED]";
  if (typeof value === "string") return value.replace(SECRET_TEXT, "$1[REDACTED]");
  if (Array.isArray(value)) return value.map(item => redactValue(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([childKey, childValue]) => [childKey, redactValue(childValue, childKey)]));
  }
  return value;
}

export function summarizeTrace(events) {
  const durations = events.map(event => event.duration).filter(value => value !== null);
  const tokenValues = events.map(event => event.totalTokens).filter(value => value !== null);
  const costs = events.map(event => event.cost).filter(value => value !== null);
  const sum = values => values.reduce((total, value) => total + value, 0);
  return {
    eventCount: events.length,
    failures: events.filter(event => event.failed).length,
    toolEvents: events.filter(event => event.toolEvent).length,
    distinctRuns: new Set(events.map(event => event.runId).filter(value => value !== "—")).size,
    totalDurationMs: durations.length ? sum(durations) : null,
    averageDurationMs: durations.length ? sum(durations) / durations.length : null,
    totalTokens: tokenValues.length ? sum(tokenValues) : null,
    reportedCostUsd: costs.length ? sum(costs) : null,
    durationFields: durations.length,
    tokenFields: tokenValues.length,
    costFields: costs.length
  };
}

export function exportRecords(events, redact = true) {
  return events.map(event => redact ? redactValue(event.raw) : event.raw);
}

if (typeof document !== "undefined") {
const $ = id => document.getElementById(id);
let events = [];
let lastSummary = null;

function pretty(value, suffix = "") {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value) + suffix;
}

function setStatus(message, isError = false) {
  const node = $("status");
  node.textContent = message;
  node.classList.toggle("error", isError);
}

function render() {
  const summary = summarizeTrace(events);
  lastSummary = summary;
  $("m-events").textContent = pretty(summary.eventCount);
  $("m-failures").textContent = pretty(summary.failures);
  $("m-duration").textContent = pretty(summary.totalDurationMs, " ms");
  $("m-tokens").textContent = pretty(summary.totalTokens);
  $("m-tools").textContent = pretty(summary.toolEvents);
  $("m-runs").textContent = pretty(summary.distinctRuns);
  $("m-cost").textContent = summary.reportedCostUsd === null ? "—" : "$" + pretty(summary.reportedCostUsd);
  $("m-avg").textContent = pretty(summary.averageDurationMs, " ms");
  const query = $("event-search").value.trim().toLowerCase();
  const visible = events.filter(event => [event.type,event.name,event.status,event.traceId,event.runId].join(" ").toLowerCase().includes(query));
  const body = $("events-body");
  body.replaceChildren();
  if (!visible.length) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5; cell.className = "muted"; cell.textContent = events.length ? "No events match this filter." : "No trace loaded yet.";
    row.append(cell); body.append(row);
  } else {
    visible.slice(0, 1000).forEach(event => {
      const row = document.createElement("tr");
      const values = [event.type, event.name, event.status, pretty(event.duration, " ms"), pretty(event.totalTokens)];
      values.forEach((value, index) => {
        const cell = document.createElement("td");
        if (index === 2) {
          const badge = document.createElement("span");
          badge.className = "pill" + (event.failed ? " bad" : "");
          badge.textContent = value; cell.append(badge);
        } else cell.textContent = value;
        row.append(cell);
      });
      body.append(row);
    });
  }
  $("export-jsonl").disabled = events.length === 0;
  $("export-report").disabled = events.length === 0;
}

function download(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = filename; anchor.click();
  URL.revokeObjectURL(url);
}

const demo = [
  { trace_id: "demo-trace-01", run_id: "run-a", timestamp: "2026-12-04T10:00:00Z", type: "llm", name: "planner-model", status: "ok", duration_ms: 820, input_tokens: 640, output_tokens: 180, cost_usd: 0.0031 },
  { trace_id: "demo-trace-01", run_id: "run-a", timestamp: "2026-12-04T10:00:01Z", type: "tool", name: "web-search", status: "ok", duration_ms: 340, input_tokens: 0, output_tokens: 0 },
  { trace_id: "demo-trace-01", run_id: "run-a", timestamp: "2026-12-04T10:00:02Z", type: "tool", name: "database-query", status: "error", duration_ms: 95, error_message: "Demo permission error" },
  { trace_id: "demo-trace-01", run_id: "run-a", timestamp: "2026-12-04T10:00:03Z", type: "llm", name: "review-model", status: "ok", duration_ms: 610, prompt_tokens: 420, completion_tokens: 95, cost_usd: 0.0018 }
];

$("analyze-btn").addEventListener("click", () => {
  try {
    events = parseTraceText($("trace-input").value);
    render();
    setStatus("Parsed " + events.length + " events. Analysis completed locally.");
  } catch (error) { events = []; render(); setStatus(error.message, true); }
});

$("demo-btn").addEventListener("click", () => {
  $("trace-input").value = JSON.stringify(demo, null, 2);
  events = parseTraceText($("trace-input").value);
  render(); setStatus("Demo loaded: 4 sample events, including one intentional failure.");
});

$("clear-btn").addEventListener("click", () => {
  $("trace-input").value = ""; $("trace-file").value = ""; $("event-search").value = "";
  events = []; render(); setStatus("Workspace cleared. No trace is retained by this page.");
});

$("trace-file").addEventListener("change", async event => {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  if (file.size > 20 * 1024 * 1024) { setStatus("File exceeds the 20 MB browser-MVP limit.", true); return; }
  try {
    $("trace-input").value = await file.text();
    setStatus("Loaded " + file.name + ". Select Analyze trace to inspect it.");
  } catch (error) { setStatus("Could not read file: " + error.message, true); }
});

$("event-search").addEventListener("input", render);

$("export-jsonl").addEventListener("click", () => {
  const rows = exportRecords(events, $("redact-toggle").checked);
  download("agent-trace-cleaned.jsonl", rows.map(row => JSON.stringify(row)).join("\n") + "\n", "application/x-ndjson");
});

$("export-report").addEventListener("click", () => {
  const report = { product: "Agent Trace Lab", reportVersion: 1, generatedAt: new Date().toISOString(), privacy: "Generated locally in the browser", redactionEnabled: $("redact-toggle").checked, summary: lastSummary, events: exportRecords(events, $("redact-toggle").checked) };
  download("agent-trace-report.json", JSON.stringify(report, null, 2), "application/json");
});

render();

}
