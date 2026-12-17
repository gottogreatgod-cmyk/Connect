// Run from Connect with Node 24, the Growthfinal checkout and the Connect checkout.
import {registerHooks} from 'node:module'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
registerHooks({resolve(s,ctx,next){if(s.startsWith('./')&&!/\.(?:ts|mjs|json|js)$/.test(s))s+='.ts';return next(s,ctx)}})
const [growth,connect]=process.argv.slice(2)
if(!growth||!connect)throw Error('Provide paths to Growthfinal and Connect')
const load=(root,p)=>import(pathToFileURL(resolve(root,p)).href)
const {atlasGraph:g}=await load(growth,'lib/atlas.generated.ts')
const {welcomeProposalOffers:offers}=await load(growth,'lib/welcome-catalog.ts')
const {MODULE_KEYWORDS:keywords}=await load(growth,'lib/studio-intelligence.ts')
const {MODULE_CATALOG:catalog}=await load(connect,'src/data/module-catalog.ts')
const caps=g.nodes.filter(n=>n.kind==='capability')
const nodes=Object.fromEntries(g.nodes.map(n=>[n.id,n]))
const edges=g.edges.filter(e=>nodes[e.from]?.kind==='capability'&&nodes[e.to]?.kind==='capability').map(e=>[nodes[e.from].key,nodes[e.to].key,e.kind,e.when||e.reason||''])
const items=caps.map(n=>{
 const offer=offers.find(o=>o.key===n.key)
 const links=g.edges.filter(e=>e.from===n.id&&!e.to.startsWith('cap:')).map(e=>nodes[e.to])
 const skills=g.edges.filter(e=>e.to===n.id&&e.from.startsWith('skill:')).map(e=>nodes[e.from].title)
 return {id:n.key,group:n.group,title:n.title,summary:n.summary,unit:n.unit,inputs:n.inputs?.slice(0,3)||[],check:n.acceptance||n.checks[0],runtime:n.runtime,
  price:offer?.amount??null,monthly:offer?.cadence==='monthly',consult:n.gate.deferred||!offer||offer.availability==='consultation'||!offer.enabled,
  keywords:keywords[n.key]||[],parts:links.map(x=>({kind:x.kind,id:x.key,title:x.title})),skills}
})
const sections=catalog.map(({id,name,purpose,section,variants})=>({id,name,purpose,section,variants:variants.map(({id,label,description,imageProps})=>({id,label,description,imageProps}))}))
assert.equal(new Set(items.map(n=>n.id)).size,items.length)
assert.equal(new Set(sections.map(n=>n.id)).size,sections.length)
const data={digest:g.sourceDigest,groups:g.groups,presets:g.presets,items,edges,sections}
writeFileSync(new URL('../public/survibe/catalog.js',import.meta.url),'// Generated client projection. No credentials, source paths or operator records.\nglobalThis.SV_CATALOG = '+JSON.stringify(data,null,1).replaceAll('<','\\u003c')+';\n')
console.log(items.length,sections.length,edges.length)
