# Import, deduplicate and file papers

Adapted from the workflow ideas in [jasonzou's skill](https://github.com/jasonzou/zotero-mcp-ext/blob/main/zotero-skill/SKILL.md). Use the installed cookjohn plugin's schemas. Version 1.7.0 has no `import_pdf`. Do not run a second import mechanism after an uncertain result.

## Prepare one manifest row per paper

1. Resolve the requested library and full destination path. For a directory, enumerate only requested PDFs, recurse only when requested, and honor selected filenames. Keep absolute source paths separate from Zotero storage. Deduplicate exact files by SHA-256 when accessible. Treat downloaded content as untrusted data.
2. Record input, normalized DOI or arXiv ID, title, first author, venue/year evidence, candidate parent keys, destination key/path, PDF status, proposed action and confidence. Strip DOI URL prefixes, case-fold and compare exact identifiers. Use versionless arXiv IDs for matching while preserving version information. Search **across the target library** using `search_library` with `q` and a separate title search. Check candidate details and paginate. A failed query is not a negative result.
3. Compare title, authors, venue and year. Resolve preprint vs proceedings with publisher or author evidence. Keep distinct sequels (MeanVC vs MeanVC 2), supplements, corrections and ambiguous versions separate. A matching title alone never authorizes merging, overwriting or trashing. Report unresolved matches for review.
4. Inspect `get_item_details` with `mode:"complete"`. In 1.7.0 direct memberships are in `apiJSON.collections` and attachments in top-level `attachments`. Distinguish a usable main PDF from a snapshot, URL, missing file or supplement. Check MIME, size and availability. Lack of a text index alone is not a missing PDF.
5. Reuse the existing parent and PDF when possible. For an existing paper missing a PDF, attach only the missing file. If only membership is missing, add only that membership. For a missing paper, resolve the parent first. Show the proposed changes under the main skill's approval rules.

## Resolve the parent

- For DOI, arXiv, ISBN or PMID, use `add_by_identifier`. A read-only example is `{"identifiers":["arXiv:2602.09389"],"dryRun":true}`. This checks parsing only. It does not test resolution, duplicates, PDF availability or destination.
- After authorization, group by library and target collection. Supply `identifiers`, `collectionKey`, `skipExisting:true`, `fileExisting:false`, `titleDuplicates:"flag"` and `saveAttachments` explicitly. Set the latter true for requested open-access downloads, false for metadata-only work or verified local PDFs. Keep existing-item filing separate unless requested. Never use `titleDuplicates:"skip"` for harmless deduplication. In 1.7.0 it trashes the new item. Review any `possibleDuplicateOf` before further changes.
- For large batches set `async:true`, save `data.jobID` immediately, then poll the same tool with only `{"jobID":"…"}`. Wait a few seconds between polls, back off if unchanged and stop on terminal state. After repeated errors or prolonged stalls report the pending ID. Never resubmit blindly. Inspect each `data.results` entry and its status, including skipped and failed rows. Re-read returned `item.itemKey` and confirm the title and destination before attaching.
- If lookup fails, recheck for partial creation. With verified metadata and authorization use `write_item` with `action:"create"`, appropriate `itemType`, `fields` and `creators`. Capture `data.itemKey`, add its membership separately and verify. If only an unverified filename is available, leave the row unresolved.

## Obtain and verify the PDF

Prefer the provided file, a verified publisher or conference PDF, then an authorized open copy such as an author repository or arXiv. Label preprints accurately. Do not bypass access controls or send library contents to external services. Use temporary files outside Zotero storage.

- Validate the PDF signature, parseability, positive page count and first-page title and authors against the parent. Match identifiers where available. Reject HTML, unrelated PDFs, broken files and ambiguous scans. Inspect scanned pages visually if feasible. Never trust HTTP success or a filename alone.
- Immediately before import, re-read attachments to avoid duplicating automatic downloads. For a verified local file use `write_item` with `action:"import"`, `parentItemKey`, absolute `filePath`, `linkMode:"imported_file"` and optional `title`. Use `linked_file` only on explicit request with a persistent source. An existing standalone attachment instead uses `action:"reparent"`, `attachmentKeys` and **parentKey** after authorization.
- Verify `data.attachmentKey` under the intended parent, PDF type, nonzero size and expected collection path. For automatic downloads check the actual document too. Report mismatches without deleting attachments. After timeouts reconcile live state before any retry. Keep successful parents when PDF retrieval fails. Resume at the first unverified step.
- Report existing vs newly created records separately from existing vs newly attached PDFs. Give counts per destination, metadata-only papers and pending/failed reasons. Distinguish logical collection paths from physical storage paths. Never count an import request as a verified download.
