# Local MCP client

Prefer registered tools. Otherwise run the bundled client from the skill directory with Node 20+ and the official MCP SDK. It connects only to the local default endpoint, lists live tools on every invocation and performs a single operation. It does not start Zotero or change preferences.

```bash
node scripts/mcp.cjs tools
node scripts/mcp.cjs schema '{"name":"write_item"}'
node scripts/mcp.cjs search_library '{"title":"MeanVC","limit":10}'
node scripts/mcp.cjs add_by_identifier '{"identifiers":["arXiv:2602.09389"],"dryRun":true}'
```

Run `npm ci --ignore-scripts` in the installed skill directory before using this client. The lockfile pins the SDK and transitive dependencies.

Use `node scripts/mcp.cjs TOOL - < args.json` for JSON via stdin. After authorization only, use `node scripts/mcp.cjs TOOL - --apply < approved.json` for writes. The client blocks writes by default. The switch does not confer user approval. Check the live schema, required action-specific fields, return value, nested per-item statuses and postconditions. A successful exit alone does not guarantee completeness.

On connection refusal check Zotero and the integrated server. If a registered client has a different configured endpoint, use that client. On missing tools check the relevant plugin settings, reconnect and rediscover. After an ambiguous write error read state before retrying. Never substitute arbitrary HTTP writes.
