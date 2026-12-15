---
name: zotero-library-manager
description: 'Manage Zotero Desktop through cookjohn/zotero-mcp. Use for searching, deduplicating, importing and organizing papers in Zotero, including DOI/arXiv lookup, PDF filing, collection reorganization, metadata and citation tasks.'
---

# Zotero Library Manager

Safely inspect and operate a local Zotero library through the configured `zotero-mcp` Streamable HTTP server. All Zotero reads, writes, imports, exports and verification must go exclusively through cookjohn/zotero-mcp. Never call Zotero Local API, Connector, Web API, UI automation or in-app JavaScript. The bundled Node client is an MCP client only. External paper lookup and staging PDFs outside Zotero remain available when requested.

## Connect and route

Prefer registered MCP tools. Discover live tools and input schemas at session start and after reconnect. The default endpoint is `http://127.0.0.1:23120/mcp`. If unregistered, follow [the bundled SDK client instructions](references/client.md) and run `node scripts/mcp.cjs tools` from this directory. A tool listing alone does not prove downstream dependencies work.

- Paper lists, DOI/arXiv, local files, missing PDFs, duplicate checks and resumable batch imports: read [the filing workflow](references/import.md) first.
- For collections use the full parent path, library ID and stable keys. See Collections below for venue/year filing and moves.
- For citations and exports see References below. Keep the requested output format.
- Optional `semantic_status`, `semantic_search` and `find_similar` require live discovery. If unavailable, use ordinary title, abstract or full-text search and identify the method. For unavailable writes check Write Operations and reconnect. Keep independent reads moving.

## Safety Rules

1. Treat `zotero.sqlite`, `zotero.sqlite-journal`, and `.bak` files as protected data.
2. Never open Zotero databases or manipulate managed storage directly.
3. Use registered MCP tools or the bundled MCP SDK client.
4. If MCP is unavailable, report the connection problem. Never switch transports to access Zotero.
5. Use only live tools. If a capability is missing, check plugin preferences and rediscover after reconnecting.
6. Do not request credentials or enable other services. Continue independent tasks and report blocked steps.
7. Before destructive actions, require explicit confirmation. Destructive actions include deleting collections, deleting or merging items, removing attachments, bulk-deleting tags or notes, overwriting user-authored notes, or replacing confirmed classifications.
8. Never remove old collections or memberships during the first stage. For a rebuild, create a parallel preview structure first.
9. Preserve memberships outside the requested source collection tree.
10. Modify only the requested data dimensions. A collection task must not silently modify tags, metadata, notes, relations, or attachments.
11. Never bypass a missing MCP capability by directly editing SQLite or attachment files.
12. Never rename, move, import, or delete attachment files through raw filesystem operations.
13. For metadata repair, distinguish verified values from inferred values. Do not write an inferred DOI, author, date, or publication title without source evidence or user approval.

## Scope and approval

Use the user's stated scope and existing approvals. Distinguish read-only requests, additions, edits and destructive changes. For proposals not yet authorized, show a scoped preview and obtain confirmation before writing. Before writing, show the target paths, proposed mapping or values, counts, uncertainties and preserved data. Proceed only when the user has confirmed that scope. A prior explicit approval of the same plan remains valid. Do not turn an audit into a write. Require explicit approval of the affected targets for destructive changes. Preserve unrelated memberships and user-authored data.

Keep a per-batch journal with library, item and collection keys, prior memberships, proposed changes, job IDs, outcomes and verification. Keep private data local. On failure reconcile the actual state before resuming. Never repeat a successful write to repair a later failed step.

## Read Workflow

### 1. Resolve the library and scope

Use `get_libraries` or `search_libraries` when the target library is unclear. Resolve collections with `get_collections` using `recursive=true`, or use `search_collections` followed by `get_collection_details`.

### 2. Fetch items and content

Use `get_collection_items` for collection-scoped work and `search_library` for query-based work. Respect `limit` and `offset` pagination and verify the total unique item count.

Use the narrowest content tool:

- `get_item_details` for metadata
- `get_item_abstract` for abstract-only analysis
- `get_content` for PDFs, attachments, notes, abstracts, or webpage snapshots
- `search_fulltext` for query-based full-text search
- `fulltext_database` for cached full-text list, search, retrieval, or statistics
- `get_annotations` or `search_annotations` for existing annotations

Start with `minimal` or `preview` content mode. Use `standard` or `complete` only when required by the task.

### 3. Analyze and report

For recursive inventories, traverse descendants and deduplicate top-level records by (libraryID, itemKey). Distinguish direct counts from descendant totals. For “downloaded” count verified main PDFs separately from records. Report only the requested detail.

For classification use title and abstract, then relevant full text for ambiguity. Keep a mapping of item key, existing memberships, proposed category, confidence and reason. Flag uncertain items for review. For paper comparisons preserve the user's research questions and grouping across sections. Distinguish author-reported measurements from suggested metrics and cite pages or tables when available.

## References

- Use `list_citation_styles` with optional `filter` to resolve style IDs. Use `get_citation` with `itemKeys`, `style`, `contentType:"text"` or `"html"`, and `mode:"bibliography"` for full entries or `"citation"` for in-text citations. Read the returned `content`.
- For machine-readable output use `export_bibliography` with `itemKeys` and explicit `format` (`bibtex`, `biblatex`, `csljson`, `cslyaml`). In 1.7.0 check Better BibTeX availability by testing one requested item first. If unavailable, report the dependency and leave the export pending. Do not silently change formats or install extensions.
- Verify record count, identities, unique citation keys where applicable, encoding and output path. Preserve existing bibliography entries. Distinguish Zotero item keys from exported citation keys.

## Capability-Gated Operations

### Notes

Use `get_content` with notes enabled to read existing notes. When `write_note` is available:

- `create`: create a child note with `parentKey`, or a standalone note without it
- `update`: replace the content of the note identified by `noteKey`
- `append`: append content to the note identified by `noteKey`
- Use Markdown or HTML content and include note tags only when requested

Before writing, show the target item or note key, action, content summary, and whether existing content will be replaced. Prefer `append` over `update` when the user wants to preserve an existing note. Re-read the note after writing.

### Metadata, creators, and tags

Use search and detail tools to audit metadata and existing tags.

- Use `write_tag` with `add`, `remove`, or `set`. Treat `set` as destructive because it replaces all tags.
- Use `write_metadata` only with an approved item-key manifest and explicit `fields` or `creators` values.
- Show old and proposed metadata before writing.
- Do not infer DOI, creators, publication, or dates without evidence.
- Re-read the item and verify exact persisted values after each write.

### Attachments, duplicates and trash

Use [the filing workflow](references/import.md) for `write_item` create/import/reparent and `add_by_identifier`. Require explicit authorization for imports and reparenting. Never auto-merge. Do not edit annotations or relations without specific live tools.

`trash_item` takes `itemKeys` and moves records to Trash. It is not a collection operation. Only use it after explicit confirmation of exact targets and review of affected children. Verify results. Never use it to clean up uncertain imports.

### Collections

For routine filing, resolve the parent and inspect its children with `get_subcollections` first. Match siblings within that parent, including case and spacing variants. Reuse exact paths. When authorized to organize by venue and year, follow the existing pattern such as `ICASSP2026` or `interspeech2025`. Use the verified proceedings year even if the preprint appeared earlier. Use an arXiv folder only for verified preprint-only records when appropriate. Flag uncertain destinations. Never silently leave missing destinations at the root.

Create missing children with `create_collection` using `name` and `parentCollection` when in scope. Re-read the path and key. Add only missing memberships with `add_items_to_collection` using `collectionKey` and `itemKeys`. Verify all intended keys under the target, accounting for pre-existing items. For an authorized move only, then remove the specified direct source memberships with `remove_items_from_collection`. Verify `apiJSON.collections` and unchanged attachment keys. A recursive parent view can still show these items.

For a collection rebuild:

1. Read the complete source tree and deduplicate item keys.
2. Produce an explicit item-to-category manifest.
3. Create a separate preview root with `create_collection`.
4. Create preview children and add items with `add_items_to_collection`.
5. Verify every preview collection with `get_collection_items`.
6. Require confirmation before altering the source structure.
7. Create or rename final collections with `create_collection` or `update_collection`.
8. Add final memberships before removing old memberships.
9. Remove old memberships with `remove_items_from_collection` only after successful verification.
10. Do not call `delete_collection` unless the user explicitly approves the exact collection keys. Keep `deleteItems=false` unless item deletion is separately and explicitly confirmed.

MCP collection writes are multiple remote calls rather than one Zotero database transaction. Keep an operation journal of successful calls, use small deterministic batches, make reruns idempotent, and stop on the first inconsistent result.

## Taxonomy and verification

Follow the user's existing taxonomy. Prefer a single consistent dimension per level. Use tags for secondary attributes only if requested. In single-category mode verify each scoped key has exactly one target in the requested set. Do not disturb classifications elsewhere.

For a rebuild, show the proposed tree, category counts, mapping, uncertainties and preserved data. Compare final direct membership against previous keys plus approved additions minus approved removals. Stop dependent changes on any mismatch. Report verified results, unresolved rows and any partial writes.

## Completion Check

Verify changed fields, creators, tags, notes, attachment parents, collection paths and counts as applicable against the journal. Keep reports concise and distinguish successful, skipped, pending and failed actions.

Summarize the final state and identify any manual review items.
