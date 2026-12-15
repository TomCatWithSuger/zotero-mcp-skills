const {test} = require('node:test')
const assert = require('node:assert/strict')
const {run} = require('../skills/zotero-library-manager/scripts/mcp.cjs')

function mock() {
  return {
    calls: [],
    async connect() {},
    async close() { this.closed = true },
    getServerVersion() { return {version:'test'} },
    async listTools({cursor}) {
      const names = cursor ? ['write_item','add_by_identifier','future_operation'] : ['search_library']
      return {
        nextCursor: cursor ? undefined : 'second',
        tools: names.map(name=>({name,inputSchema:{
          properties:{title:{},dryRun:{},identifiers:{},jobID:{}},
          required:name==='search_library'?['title']:[]
        }}))
      }
    },
    async callTool(request) {
      this.calls.push(request)
      return {content:[{type:'text',text:'{"ok":true}'}]}
    }
  }
}

test('discovery follows cursors and closes without calling a tool', async()=>{
  const c=mock()
  assert.equal((await run(['tools'],c)).tools.length,4)
  assert.ok(c.closed)
  assert.deepEqual(c.calls,[])
})
test('search forwards Unicode and parses JSON', async()=>{
  const c=mock()
  assert.deepEqual(await run(['search_library','{"title":"语音"}'],c),{ok:true})
  assert.equal(c.calls[0].arguments.title,'语音')
})
test('reject unavailable tools, missing fields and unexpected arguments',async()=>{
  for(const argv of [['missing'],['search_library'],['search_library','{"title":"a","typo":1}']]){
    const c=mock()
    await assert.rejects(run(argv,c), /unavailable|argument/)
    assert.equal(c.calls.length,0)
    assert.ok(c.closed)
  }
})
test('default deny includes unknown operations and fake dry runs',async()=>{
  for(const argv of [['write_item'],['future_operation'],['add_by_identifier','{"dryRun":"true"}'],
    ['add_by_identifier','{"jobID":"job","identifiers":["x"]}']]){
    const c=mock()
    await assert.rejects(run(argv,c),/Blocked/)
    assert.equal(c.calls.length,0)
  }
})
test('identifier previews and job polls work without apply',async()=>{
  for(const args of [{dryRun:true,identifiers:['x']},{jobID:'job'}]){
    const c=mock()
    await run(['add_by_identifier',JSON.stringify(args)],c)
    assert.equal(c.calls.length,1)
  }
})
test('explicit mock write runs once and never retries on timeout',async()=>{
  const c=mock()
  c.callTool=async request=>{c.calls.push(request);throw Error('timeout')}
  await assert.rejects(run(['write_item','{}','--apply'],c),/timeout/)
  assert.equal(c.calls.length,1)
  assert.ok(c.closed)
})
