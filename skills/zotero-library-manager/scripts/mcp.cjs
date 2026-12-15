#!/usr/bin/env node
// Local fallback when the host does not register the Zotero MCP tools.
const {readFileSync} = require('node:fs')
const {Client} = require('@modelcontextprotocol/sdk/client/index.js')
const {StreamableHTTPClientTransport} = require('@modelcontextprotocol/sdk/client/streamableHttp.js')
const read = new Set(('get_libraries search_libraries search_library search_annotations get_item_details get_annotations get_content get_collections search_collections get_collection_details get_collection_items get_subcollections search_fulltext get_item_abstract fulltext_database export_bibliography get_citation list_citation_styles semantic_search semantic_status find_similar').split(' '))
async function run(argv, client) {
  const [name='tools', input='{}', flag, ...extra] = argv
  if (extra.length || (flag && flag !== '--apply')) throw Error('Usage: mcp.cjs TOOL JSON_OR_DASH [--apply]')
  const args = JSON.parse(input === '-' ? readFileSync(0,'utf8') : input)
  if (!args || Array.isArray(args) || typeof args !== 'object') throw Error('Expected a JSON object')
  const preview = name === 'add_by_identifier' && (args.dryRun === true ||
    (Object.keys(args).length === 1 && typeof args.jobID === 'string' && args.jobID.trim()))
  try {
    await client.connect(new StreamableHTTPClientTransport(new URL('http://127.0.0.1:23120/mcp'),{requestInit:{redirect:'error'}}))
    let cursor
    const tools = []
    do {
      const page = await client.listTools({cursor})
      tools.push(...page.tools)
      cursor = page.nextCursor
    } while (cursor)
    if (name === 'tools') return {server:client.getServerVersion(), tools:tools.map(t=>t.name)}
    const tool = tools.find(t=>t.name === (name==='schema' ? args.name : name))
    if (!tool) throw Error('Tool unavailable. Check tools and plugin preferences.')
    if (name==='schema') return tool
    if ((!read.has(name) || (name === "fulltext_database" && !["list","search","get","stats"].includes(args.action))) && !preview && flag !== '--apply') throw Error('Blocked before tools/call. Authorized writes require --apply.')
    for (const key of Object.keys(args)) {
      if (!Object.hasOwn(tool.inputSchema.properties,key)) throw Error('Unknown argument: '+key)
    }
    for (const key of tool.inputSchema.required || []) {
      if (!Object.hasOwn(args,key)) throw Error('Missing argument: '+key)
    }
    const result = await client.callTool({name,arguments:args})
    const blocks = result.content || []
    let value = result.structuredContent ?? blocks
    if (!result.structuredContent && blocks.length===1 && blocks[0].type==='text') {
      value = blocks[0].text
      try { value = JSON.parse(value) } catch {}
    }
    if (result.isError || value?.success===false) process.exitCode=1
    return value
  } finally { await client.close() }
}
module.exports = {run}
if (require.main === module) run(process.argv.slice(2), new Client({
  name:'zotero-library-manager',version:require('../package.json').version
})).then(value=>console.log(JSON.stringify(value))).catch(e=>{
  console.error(e.message)
  process.exitCode=1
})
