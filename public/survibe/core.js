/* Shared deterministic scope compiler. The browser, local server and tests all consume this file. */
globalThis.SV = (function (c) {
'use strict'
const short={'access-security':'Security','accounting':'Accounting','advertising':'Advertising','ai-budgets':'AI usage limits',analytics:'Analytics',appointments:'Appointments','back-office-ai':'Office assistant',backups:'Backups','campaign-ai':'AI campaigns','check-in':'Check-in',citations:'Directories',classes:'Classes',consent:'Consent', 'content-program':'Content & blog',crm:'CRM', 'customer-portal':'Client portal','customer-retention':'Retention','data-sync':'Data sync','door-access':'Door access',ecommerce:'Online store','email-marketing':'Email campaigns','engineering-support':'Engineering',esign:'E-signatures',expenses:'Expenses','field-service':'Field service','furniture-workshop':'Workshop',hosting:'Hosting','human-handoff':'Human handoff',inventory:'Inventory',invoicing:'Invoicing','keyword-research':'Keywords','local-seo':'Local SEO',loyalty:'Loyalty','member-mobile':'Member app',memberships:'Memberships',migration:'Migration',monitoring:'Monitoring',multilingual:'Languages','online-intake':'Online forms','payment-security':'Payment checks',payments:'Payments',payroll:'Payroll','pickup-delivery':'Pickup & delivery','point-of-sale':'Point of sale','product-catalog':'Product catalog','public-research':'Market research',quotes:'Quotes',reputation:'Reviews','restaurant-menu':'Digital menu','sms-marketing':'SMS','staff-onboarding':'Onboarding','staff-planning':'Staff shifts','table-reservations':'Table requests',training:'Staff training','transactional-email':'Email receipts','visual-editor':'Visual editor','voice-receptionist':'AI receptionist','web-chat':'AI web chat',website:'Website',whatsapp:'WhatsApp','workflow-automation':'Automations',accessibility:'Accessibility'}
const caps=new Map(c.items.map(n=>[n.id,{...n,label:short[n.id]||n.title}]))
const sections=new Map(c.sections.map(s=>[s.id,s]))
const unique=arr=>[...new Set(arr)]
const edges=(id)=>c.edges.filter(e=>e[0]===id)
const labels={requires:'Requires',included:'Included','needs-unless-existing':'Needed unless provided',recommends:'Recommended',conditional:'Optional link'}
const fold=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const preset=id=>c.presets.find(p=>p.id===id)||c.presets.at(-1)
const money=n=>'€'+Number(n).toLocaleString('en-US')
function blank(){return {schema:'survibe.scope/1',catalog:c.digest,name:'',city:'',url:'',pitch:'',industry:'general',runtime:'node',style:'editorial',explicit:[],existing:[],excluded:[],extra:[],hidden:[],order:[],variants:{},copy:{},rev:0}}
const clean=(s,max=120)=>typeof s==='string'?s.trim().slice(0,max):''
function normalize(raw){
 if(!raw||raw.schema!=='survibe.scope/1'||raw.catalog!==c.digest)throw Error('Use an exported Survibe scope from this catalog revision.')
 const x=blank()
 for(const k of ['name','city','url','pitch'])x[k]=clean(raw[k],k==='name'?64:k==='city'?55:260)
 x.rev=Number.isSafeInteger(raw.rev)&&raw.rev>=0?raw.rev:0
 x.industry=preset(raw.industry).id
 x.runtime=raw.runtime==='php'?'php':'node'
 x.style=['editorial','contrast','minimal'].includes(raw.style)?raw.style:'editorial'
 for(const k of ['explicit','existing','excluded','extra','hidden','order']){
  if(!Array.isArray(raw[k])||raw[k].length>100||raw[k].some(id=>!(['explicit','existing','excluded'].includes(k)?caps:sections).has(id)))throw Error('Unknown or invalid selections in this scope.')
  x[k]=unique(raw[k])
 }
 x.existing=x.existing.filter(k=>!x.explicit.includes(k))
 for(const [id,s] of sections){
  if(s.variants.some(v=>v.id===raw.variants?.[id]))x.variants[id]=raw.variants[id]
  if(raw.copy?.[id])x.copy[id]=clean(raw.copy[id],300)
 }
 return x
}
const modulesToSections={'restaurant-menu':['menu-board'],'voice-receptionist':['contact-form'],'web-chat':['contact-form'],'field-service':['how-it-works'],'table-reservations':['booking-panel'],appointments:['booking-panel'],ecommerce:['product-grid'],'product-catalog':['product-grid'],'pickup-delivery':['menu-board','primary-cta'],'online-intake':['contact-form'],quotes:['multi-step-form'],'email-marketing':['newsletter-signup'],reputation:['review-carousel'],'content-program':['article-teaser'],'local-seo':['location-card','hours-table'],memberships:['pricing-table'],classes:['course-list'],training:['course-list'],'data-sync':['integration-cloud'],consent:['compliance-panel'],'furniture-workshop':['interactive-tabs']}
function compile(s){
 const all=new Set(),why={}
 function add(id,parent){if(!caps.has(id))throw Error('Unknown module');if(parent)(why[id]??=[]).push(parent)
  if(all.has(id))return;all.add(id);for(const [,target,type] of edges(id))if(type==='requires')add(target,id)}
 s.explicit.forEach(id=>add(id))
 const linked=c.edges.filter(e=>all.has(e[0]))
 const included=unique(linked.filter(e=>e[2]==='included').map(e=>e[1]))
 const needs=unique(linked.filter(e=>e[2]==='needs-unless-existing'&&!s.existing.includes(e[1])&&!all.has(e[1])&&!included.includes(e[1])).map(e=>e[1]))
 const auto=[...all].filter(k=>!s.explicit.includes(k)), selected=[...all]
 const rows=selected.map(id=>caps.get(id))
 const once=rows.filter(n=>!n.monthly&&!included.includes(n.id)&&!n.consult).reduce((a,n)=>a+(n.price||0),0)
 const monthly=rows.filter(n=>n.monthly&&!included.includes(n.id)&&!n.consult).reduce((a,n)=>a+(n.price||0),0)
 const review=unique([...selected,...included]).map(k=>caps.get(k)).filter(n=>(!included.includes(n.id)&&(n.consult||n.price==null))||n.runtime[s.runtime]==='adapter-required').map(n=>n.id)
 const conflicts=unique([...selected,...included].filter(id=>s.excluded.includes(id)))
 const suggested=unique([...needs,...linked.filter(e=>e[2]==='recommends').map(e=>e[1]),...preset(s.industry).capabilities,...linked.filter(e=>e[2]==='conditional').map(e=>e[1])]).filter(k=>!all.has(k)&&!included.includes(k)&&!s.excluded.includes(k)&&!s.existing.includes(k)&&!edges(k).some(e=>['requires','included'].includes(e[2])&&s.excluded.includes(e[1])))
 const layout=['site-header','hero','benefit-grid',...selected.flatMap(k=>modulesToSections[k]||[]),...s.extra,'primary-cta','site-footer']
 const possible=unique(layout.filter(k=>!s.hidden.includes(k)))
 const page=selected.length?unique([...s.order.filter(k=>possible.includes(k)),...possible]):[]
 if(s.order.length){for(const id of possible.filter(k=>!s.order.includes(k))){const following=possible.slice(possible.indexOf(id)+1).find(k=>s.order.includes(k));if(following){page.splice(page.indexOf(id),1);page.splice(page.indexOf(following),0,id)}}}
 if(selected.length&&!page.length)page.push('hero')
 const blocks=page.map(id=>({moduleId:id,variantId:s.variants[id]||'a',props:{title:s.copy[id]||sections.get(id).name}}))
 return {all:selected,why,auto,included,needs,once,monthly,review,suggested,conflicts,page,blocks}
}
function toggle(s,id){
 const p=compile(s)
 if(!caps.has(id))throw Error('Unknown selection')
 if(p.auto.includes(id))throw Error('Required by '+p.why[id].map(k=>caps.get(k).label).join(', ')+'. Remove the parent first.')
 if(s.explicit.includes(id)){if(p.why[id]?.length)throw Error('Required by '+p.why[id].map(k=>caps.get(k).label).join(', ')+'. Remove the parent first.');s.explicit=s.explicit.filter(k=>k!==id);if(!p.included.includes(id))s.excluded=unique([...s.excluded,id]);return}
 if(p.included.includes(id))throw Error('Already included in this package.')
 const closure=compile({...s,explicit:[id]})
 const blocked=[...closure.all,...closure.included].filter(k=>k!==id&&s.excluded.includes(k))
 if(blocked.length)throw Error('This adds '+blocked.map(k=>caps.get(k).label).join(', ')+'. Add it explicitly first to undo your exclusion.')
 s.excluded=s.excluded.filter(k=>k!==id)
 s.existing=s.existing.filter(k=>k!==id);s.explicit.push(id)
 s.hidden=s.hidden.filter(k=>!(modulesToSections[id]||[]).includes(k))
}
function links(id){
 const list=[]
 const reverse={requires:'Required by',included:'Included in','needs-unless-existing':'Supports',recommends:'Suggested for',conditional:'Works with'}
 for(const e of [...edges(id),...c.edges.filter(e=>e[1]===id)]){
  const [a,b,type,note]=e,k=a===id?b:a
  if(list.some(x=>x.id===k))continue
  list.push({id:k,kind:type,label:a===id?labels[type]:reverse[type],note})
 }
 return list.sort((a,b)=>['requires','included','needs-unless-existing','recommends','conditional'].indexOf(a.kind)-['requires','included','needs-unless-existing','recommends','conditional'].indexOf(b.kind))
}
const industryWords={restaurant:'cafe|restaurant|bistro|bar(?: |$)|pizza|restoran|kavine|food truck',retail:'online shop|online store|ecommerce|retail|parduotuv',beauty:'salon|beauty|spa|hair|nail|barber|grozio',trades:'plumb|electrician|repair|construction|santech|statyb',health:'clinic|dentist|dental|klinik',fitness:'gym|fitness|yoga|sport',education:'school|education|academy|courses|school|mokykl',accommodation:'hotel|hostel|accommodation|viesbut',furniture:'kitchens|furniture|cabinet|joiner|bald',services:'agency|consultant|lawyer|agency|photographer|studio',events:'festival|events|wedding|rengin',nonprofit:'charity|nonprofit|labdar'}
function interpret(text,s){
 const assignment=text.trim().match(/^(?:set |change |update )?(?:the )?(business name|name|city|location|headline|title|description|pitch|style|pavadinimas|miestas|antraštė)(?: to |[:=]\s*)(.+)$/i)
 if(assignment){
 const field=({name:'name','business name':'name',pavadinimas:'name',location:'city',city:'city',miestas:'city',headline:'headline',title:'headline',antraste:'headline',pitch:'pitch',description:'pitch',style:'style'})[fold(assignment[1])]
 const val=field==='style'?fold(assignment[2]):assignment[2].trim()
 if(field==='style'&&!['minimal','contrast','editorial'].includes(val))return {industry:s.industry,yes:[],no:[],message:'Choose editorial, contrast or minimal.'}
 return {industry:s.industry,yes:[],no:[],edits:{[field]:val},message:'Updated your '+field+'. You can undo that change in the toolbar.'}
 }
 const str=fold(text),ind=Object.keys(industryWords).find(k=>new RegExp('(?:^| )('+industryWords[k]+')').test(str))||s.industry
 text=text.trim();const getUrl=String(text).trim().match(/^(?:https?:\/\/)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?:[\/?#]\S*)?$/i)
 if(getUrl){const u=new URL(/^https?:/i.test(text)?text:'https://'+text);return {url:u.origin,industry:ind,yes:[],no:[],message:'I saved the site address as a reference. No pages were fetched. What should the new site keep or change?'}}
 const yes=[],no=[]
 const extra={website:['site','web design'],analytics:['reports'],'local-seo':['seo','google','search ranking'],'web-chat':['chat','ai chat'],'voice-receptionist':['voice','answer calls','phone assistant','ai receptionist'],'table-reservations':['reserve a table','table booking*'],'online-intake':['contact form','inquiry'],'payments':['card processing'],crm:['contacts'],quotes:['estimate*','price calculator','price estimator']}
 for(const t of text.toLowerCase().replace(/don['’]t/g,'do not').split(/[,;.!?\n]|\b(?:but|however|instead|tačiau|bet)\b/i)){
  const words=fold(t).split(' ')
  const hits=[]
  for(const [id,n] of caps){
   const keys=[...n.keywords,...(extra[id]||[]),fold(n.label),fold(id)]
   for(const val of keys){
    const tokens=val.split(' ').map(k=>fold(k)+(k.endsWith('*')?'*':''))
    const at=words.findIndex((w,i)=>tokens.every((k,j)=>k.endsWith('*')?words[i+j]?.startsWith(k.slice(0,-1)):words[i+j]===k))
    if(at>=0)hits.push({id,at,len:tokens.length})
   }
  }
  const pos=words.findIndex(w=>/^(booking|bookings|reserve|reservations?|rezervac\w*)$/.test(w))
  if(pos>=0)hits.push({id:ind==='restaurant'?'table-reservations':'appointments',at:pos,len:1})
  const taken=new Set()
  for(const {id,at,len} of hits.sort((a,b)=>b.len-a.len||a.at-b.at)){
   if(taken.has(at))continue
   for(let j=at;j<at+len;j++)taken.add(j)
   const before=words.slice(0,at).join(' ').replace(/\bnot only\b/g,'')
   const neg=/\b(no|not|never|without|exclude|skip|remove|drop|be|nereikia|ne|nenoriu|pasalinti)\b/.test(before)||id==='website'&&/\b(keep|already|existing|turiu svetaine)\b/.test(words.join(' '))
   ;if(id==='voice-receptionist'&&/\bmore\b.{0,30}\bcalls\b/.test(str)&&!/(receptionist|missed|answer|voice|phone assistant)/.test(str)){if(!neg)yes.push('local-seo');continue}
   ;(neg?no:yes).push(id)
  }
 }
 const y=unique(yes).filter(id=>!no.includes(id)&&!s.explicit.includes(id)&&!edges(id).some(e=>['requires','included'].includes(e[2])&&no.includes(e[1])))
 const n=unique(no)
 const price=/\b(price|prices|cost|how much|kaina|kiek)\b/.test(str)
 const total=compile(s)
 let message=price&&!y.length?'Your priced scope starts at '+money(total.once)+(total.monthly?' plus '+money(total.monthly)+' monthly.':'.'):''
 if(n.length)message+=' I’ll keep '+n.map(k=>caps.get(k).label).join(', ')+' out of suggestions. Review any removals below.'
 if(y.length)message+=' I found '+y.length+' matching '+(y.length===1?'module':'modules')+'. Choose which to add.'
 if(/\b(what does|what is|explain|how does|kas yra)\b/.test(str)&&yes.length&&!n.length){
 const mod=caps.get(yes[0]),related=links(mod.id).slice(0,3)
 message=mod.label+' — '+mod.summary+(related.length?' '+related.map(r=>r.label+' '+caps.get(r.id).label).join('. ')+'.':'')
 }
 if(/\bmore\b.{0,30}\bcalls\b/.test(str)&&!/(receptionist|missed|answer|voice|phone assistant)/.test(str))message+=' Do you want more enquiries, or help answering calls you already receive?'
 if(!message)message='For '+preset(ind).label.toLowerCase()+', I would start with the recommendations below. You can also ask about a specific module or enter a website address.'
 return {yes:y,no:n,industry:ind,message:message.trim()}
}
return {c,caps,sections,unique,fold,preset,money,blank,normalize,compile,toggle,links,interpret,modulesToSections}
})(globalThis.SV_CATALOG);
