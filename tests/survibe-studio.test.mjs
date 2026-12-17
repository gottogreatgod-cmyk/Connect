import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const here=new URL('../web/',import.meta.url)
const root=process.argv[2]?pathToFileURL(resolve(process.argv[2])+'/'):existsSync(here)?here:new URL('../public/survibe/',import.meta.url)
for(const name of ['catalog','core','render','audit'])if(existsSync(new URL(name+'.js',root)))await import(new URL(name+'.js',root))
const {blank,compile,toggle,interpret,normalize,c,caps,sections,links}=globalThis.SV
const {markup}=globalThis.SV_RENDER
const plan=(ids,runtime='node')=>compile({...blank(),explicit:ids,runtime})
test('real catalog and relationship endpoints',()=>{
 assert.equal(caps.size,62);assert.equal(sections.size,29);assert.equal(c.edges.length,143)
 for(const [a,b] of c.edges){assert.ok(caps.has(a));assert.ok(links(b).some(e=>e.id===a))}
 for(const p of c.presets)for(const id of p.capabilities)assert.ok(caps.has(id))
})
test('62 modules × 2 targets and 13 business presets compile with valid page sections',()=>{
 for(const industry of c.presets){
  const x={...blank(),industry:industry.id,explicit:industry.capabilities}
  assert.ok(markup(x).includes('<h1>'))
 }
 for(const id of caps.keys())for(const runtime of ['node','php']){
  const x={...blank(),runtime};toggle(x,id)
  const p=compile(x)
  assert.ok(p.all.includes(id))
  assert.ok(p.page.every(k=>sections.has(k)))
  assert.ok(!p.suggested.some(k=>p.all.includes(k)))
  assert.ok(markup(x).includes('noindex'))
  if(caps.get(id).runtime[runtime]==='adapter-required')assert.ok(p.review.includes(id))
 }
})
test('all section variants render, the optional private composition check recognizes each',()=>{
 let count=0
 for(const n of sections.values())for(const v of n.variants){
  const x=normalize({...blank(),explicit:['website'],extra:[n.id],variants:{[n.id]:v.id}})
  assert.ok(markup(x).includes('id="'+n.id+'"'))
  const blocks=compile(x).blocks
  assert.ok(blocks.some(b=>b.moduleId===n.id&&b.variantId===v.id))
  if(globalThis.svAudit)assert.ok(!globalThis.svAudit(blocks).findings.some(f=>f.id==='unknown-module'))
  count++
 }
 assert.equal(count,58)
})
test('customer exclusions, price and consultation',()=>{
 const x=blank()
 for(const id of ['website','restaurant-menu','table-reservations'])toggle(x,id)
 assert.equal(compile(x).once,2170);assert.equal(compile(x).page.length,7)
 toggle(x,'hosting');assert.equal(compile(x).monthly,49)
 toggle(x,'voice-receptionist');assert.ok(compile(x).auto.includes('human-handoff'))
 assert.throws(()=>toggle(x,'human-handoff'))
 assert.ok(compile(x).review.includes('voice-receptionist'))
 toggle(x,'voice-receptionist');assert.ok(!compile(x).all.includes('human-handoff'))
 assert.equal(plan(['ecommerce','payments','product-catalog']).once,plan(['ecommerce']).once)
 assert.ok(plan(['memberships'],'php').review.includes('payments'))
 const no={...blank(),excluded:['payments']};assert.throws(()=>toggle(no,'ecommerce'))
})
test('project boundaries and escaping',()=>{
 assert.throws(()=>normalize({...blank(),explicit:['not-real']}))
 assert.throws(()=>normalize({...blank(),catalog:'different'}))
 const x=normalize({...blank(),explicit:['website'],city:'<script>bad()</script>',name:'A&B',extra:['location-card'],copy:{hero:'<img src=x onerror=alert(1)>'},plan:{once:0}})
 assert.ok(compile(x).once>0)
 const html=markup(x)
 assert.ok(html.includes('A&amp;B'))
 assert.doesNotMatch(html,/<script>|<img src=x|A&amp;amp;B/)
 assert.ok(markup({...x,explicit:['online-intake']}).includes('disabled'))
 assert.ok(markup({...x,explicit:['online-intake']},true).includes('survibe:sample'))
})
test('English and Lithuanian intent, draft edits and URL-only intake',()=>{
 for(const msg of ['I need a restaurant website with a menu, table reservations and no payments.','Man reikia svetainės restoranui su meniu ir staliukų rezervacija be mokėjimų']){
  const intent=interpret(msg,blank())
  assert.equal(intent.industry,'restaurant')
  for(const id of ['website','restaurant-menu','table-reservations'])assert.ok(intent.yes.includes(id))
  assert.ok(intent.no.includes('payments'));assert.ok(!intent.yes.includes('payments'))
 }
 assert.deepEqual(interpret('Add reservations, but do not add payments.',blank()).no,['payments'])
 assert.equal(interpret('Set name to Kauno Sodas',blank()).edits.name,'Kauno Sodas')
 assert.equal(interpret('Style: minimal',blank()).edits.style,'minimal')
 assert.equal(interpret('example.com',blank()).url,'https://example.com')
 assert.ok(!interpret('I want more plumbing calls',blank()).yes.includes('voice-receptionist'))
})
test('resuming a saved design preserves order and removes duplicate page blocks',()=>{
 const x=normalize({...blank(),explicit:['website','appointments','table-reservations'],order:['site-header','hero','site-footer'],extra:['booking-panel']})
 const y=compile(x)
 assert.equal(y.page.at(-1),'site-footer');assert.equal(y.page.filter(k=>k==='booking-panel').length,1)
 assert.deepEqual(y,compile(normalize(JSON.parse(JSON.stringify(x)))))
})
