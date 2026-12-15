# zotero-mcp-skills

[简体中文](README_CN.md) · [Skill](skills/zotero-library-manager/SKILL.md) · [Examples](examples) · [MIT](LICENSE)

Manage a Zotero library with an AI agent through [cookjohn/zotero-mcp](https://github.com/cookjohn/zotero-mcp). This independent project contains one skill, **zotero-library-manager**, and an optional local MCP client.

> Check these DOIs against my library. Show existing papers, missing PDFs and proposed collection paths. Wait for approval before writing.

The skill guides the agent through matching preprints with published papers, verifying PDFs against parent records, organizing collections, comparing papers and generating citations. The agent coordinates these steps. The bundled client runs one MCP operation at a time.

## Quick start

1. Install the [Zotero MCP Plugin](https://github.com/cookjohn/zotero-mcp/releases) in Zotero Desktop. Enable its integrated MCP server and keep Zotero running. Start with write operations disabled.
2. Clone this repository. Open it in an agent that can read local files. Ask it to use [SKILL.md](skills/zotero-library-manager/SKILL.md), or copy the entire skill folder to your client's skills directory. Keep any existing custom version separate.
3. If your agent already exposes the plugin's tools, use them directly. Otherwise install Node.js 20+ and npm, then run the commands below from the repository root. If you copied the skill, run the install in the copy.

```sh
git clone https://github.com/TomCatWithSuger/zotero-mcp-skills.git
cd zotero-mcp-skills
cd skills/zotero-library-manager
npm ci --ignore-scripts
node scripts/mcp.cjs tools
node scripts/mcp.cjs search_library '{"title":"MeanVC","limit":5}'
```

The JSON examples use Bash syntax. For other shells, see [client instructions](skills/zotero-library-manager/references/client.md). A successful tools call lists the server version and enabled capabilities. A search may legitimately return no matches.

| Client | Example location for the whole skill folder |
| --- | --- |
| Codex | `~/.agents/skills/zotero-library-manager` |
| Claude Code | `~/.claude/skills/zotero-library-manager` |
| GitHub Copilot | `~/.copilot/skills/zotero-library-manager` |

## Try a workflow

- [Import papers and fill missing PDFs](examples/paper-import.md)
- [Organize papers by venue and year](examples/classification.md)
- [Compare papers with page-level evidence](examples/literature-review.md)

## Access and limits

All library access goes through MCP. The client uses `http://127.0.0.1:23120/mcp`. For another endpoint, configure the agent's MCP connection. The skill does not call Zotero Local API, Connector or Web API directly.

The CLI blocks writes unless passed `--apply`. Registered MCP tools bypass this CLI guard. Review proposed changes and use the plugin's write settings for enforcement. Back up your library before bulk edits. Do not share logs containing private metadata. Your agent may process library content remotely, and identifier resolution or PDF retrieval can contact external sources.

Tested with plugin 1.7.0 on macOS. Available tools depend on version and preferences. Machine-readable bibliography exports may require Better BibTeX. A missing tool stops that operation. No automatic switch to another Zotero interface.

## Development

After installing dependencies, run `node --test tests/client.test.cjs` from the repository root. Tests use a mock client and require no Zotero data. Please include the OS, plugin version and a sanitized reproduction when reporting issues.

The import workflow draws on [jasonzou's skill](https://github.com/jasonzou/zotero-mcp-ext/blob/main/zotero-skill/SKILL.md). The client uses the [official MCP SDK](https://github.com/modelcontextprotocol/typescript-sdk). Neither Zotero nor the plugin is bundled.
