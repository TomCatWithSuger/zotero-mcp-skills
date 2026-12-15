# Import papers · 批量导入

> Check arXiv:2602.09389 against my library. Show the matching parent, PDF status and proposed destination. Preview only.

> 请核对 arXiv:2602.09389 是否已入库，列出父条目、附件状态和建议归档位置，先不写入。

From the skill folder, test identifier parsing without creating a record.

```sh
node scripts/mcp.cjs add_by_identifier '{"identifiers":["arXiv:2602.09389"],"dryRun":true}'
```

Parsing does not check duplicates. Search the library separately. If a matching parent exists, verify its attachments before requesting any import. After approval, retry only unfinished steps. See [filing details](../skills/zotero-library-manager/references/import.md).
