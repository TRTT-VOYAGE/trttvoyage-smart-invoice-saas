export function parseToolsCatalog(markdown) {
  const tools = [];
  let category = "Uncategorized";
  for (const rawLine of String(markdown).split(/\r?\n/)) {
    const heading = rawLine.match(/^===\s+(.+?)\s+\d+\s*-\s*\d+\s*===$/);
    if (heading) { category = heading[1].trim(); continue; }
    const item = rawLine.match(/^(\d+)\.\s+(.+?)\s*$/);
    if (item) tools.push({ id: Number(item[1]), name: item[2], category });
  }
  return tools;
}
export function validateToolsCatalog(tools) {
  const ids = tools.map(tool => tool.id);
  return { count: tools.length, uniqueIds: new Set(ids).size,
    sequential: tools.length === 500 && ids.every((id, index) => id === index + 1),
    categories: [...new Set(tools.map(tool => tool.category))] };
}