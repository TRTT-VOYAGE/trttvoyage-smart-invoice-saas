import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseToolsCatalog, validateToolsCatalog } from "../saas/idea-catalog.mjs";

test("the owner source contains exactly 500 sequential, uniquely numbered ideas", async () => {
  const markdown = await readFile(new URL("../500-TOOLS-LIST.md", import.meta.url), "utf8");
  const tools = parseToolsCatalog(markdown);
  const result = validateToolsCatalog(tools);
  assert.equal(result.count, 500);
  assert.equal(result.uniqueIds, 500);
  assert.equal(result.sequential, true);
  assert.equal(result.categories.length, 10);
});
test("source parser preserves names and category boundaries", () => {
  const tools = parseToolsCatalog("=== AI TOOLS 1-2 ===\n1. Tiger Prompt Tester\n2. Prompt Builder\n=== TRAVEL 3-3 ===\n3. Trip Planner");
  assert.deepEqual(tools, [
    { id: 1, name: "Tiger Prompt Tester", category: "AI TOOLS" },
    { id: 2, name: "Prompt Builder", category: "AI TOOLS" },
    { id: 3, name: "Trip Planner", category: "TRAVEL" }
  ]);
});
test("empty or malformed input does not invent catalogue rows", () => {
  assert.deepEqual(parseToolsCatalog("No numbered ideas here"), []);
});
