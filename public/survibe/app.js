/* Survibe workspace. All state changes go through the checked scope compiler. */
(()=>{
'use strict'
const {c,caps,sections,unique,fold,preset,money,blank,normalize,compile,toggle,links,interpret}=SV
const {markup,profiles,esc}=SV_RENDER
const $=id=>document.getElementById(id)
const paths={map:'M9 5h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 10v3M6 16v-3h12v3',site:'M3 5h18v14H3zM3 10h18M7 7.5h.2M10 7.5h.2M9 10v9',review:'M6 4h12a2 2 0 012 2v15H4V6a2 2 0 012-2M9 2h6v4H9zM8 11h8M8 15h5',search:'M18 10a7.5 7.5 0 11-15 0 7.5 7.5 0 0115 0M16 16l5 5',plus:'M5 12h14M12 5v14',minus:'M5 12h14',check:'M4 13l5 5L20 6',close:'M6 6l12 12M6 18L18 6',edit:'M15 5l4 4M4 20l5-1L21 7l-4-4L5 15z',desktop:'M2 4h20v13H2zM12 17v4M8 21h8',phone:'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2M11 19h2',fit:'M3 9V4h5M16 4h5v5M3 15v5h5M21 15v5h-5',file:'M5 3h10l4 4v14H5zM14 3v6h5M9 13h6M9 17h4',save:'M6 18a5 5 0 01-1-10 7 7 0 0113 1 4.5 4.5 0 010 9M9 14l3 3 6-7',download:'M12 3v12M7 10l5 5 5-5M4 16v5h16v-5',undo:'M4 10l5-5M4 10l5 5M5 10h10a5 5 0 010 10h-4',up:'M5 14l7-7 7 7',down:'M5 10l7 7 7-7',pin:'M12 22S4 14 4 9a8 8 0 1116 0c0 5-8 13-8 13zM15 9a3 3 0 11-6 0 3 3 0 016 0',chat:'M4 4h16v13H9l-5 4zM8 9h8M8 13h5',sales:'M15 21v-2a5 5 0 00-5-5H7a5 5 0 00-5 5v2M12 7a3.5 3.5 0 11-7 0 3.5 3.5 0 017 0M16 4a3.5 3.5 0 010 7M18 15q4 1 4 6',commerce:'M4 7h16l1 14H3zM8 9V6a4 4 0 018 0v3',team:'M3 7h18v13H3zM8 7V4h8v3M3 12q9 5 18 0M12 13v3',care:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 11l3 3 5-6',automation:'M4 20v-6M10 20V4M16 20V9M22 20V2',calendar:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2',languages:'M3 5h12M9 2v3M5 8l7 9M13 5Q12 13 3 18M13 21l4-11 5 11M15 17h5',layers:'M12 2l10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',mic:'M9 6a3 3 0 016 0v5a3 3 0 01-6 0zM5 10v1a7 7 0 0014 0v-1M12 18v4M9 22h6',eye:'M2 12Q12 -3 22 12Q12 27 2 12zM15 12a3 3 0 11-6 0 3 3 0 016 0',more:'M5 12h.3M12 12h.3M19 12h.3',sliders:'M3 7h6m4 0h8M3 17h11m4 0h3M9 5h4v4H9zM14 15h4v4h-4z',send:'M3 4l18 8-18 8 4-8zM7 12h8',heart:'M12 21L3 11C-1 4 8 0 12 7C16 0 25 4 21 11z'}
const ic=(k,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]||paths.layers}"/></svg>`
const paint={visibility:['#13775d','#e1f6ed','pin'],website:['#5546d9','#edeaff','site'],care:['#047688','#dcf6f7','care'],messaging:['#9e42ba','#f7e8ff','chat'],automation:['#bb5a15','#ffeddc','automation'],team:['#335faa','#e5efff','team'],commerce:['#cc3664','#ffe8ef','commerce'],sales:['#2166be','#e6f1ff','sales'],members:['#a45720','#fff0e4','heart']}
const custom={'local-seo':'pin',multilingual:'languages','visual-editor':'edit','voice-receptionist':'mic',appointments:'calendar','table-reservations':'calendar','content-program':'file',advertising:'send',accessibility:'eye','keyword-research':'search'}
const icon=(id,big=false)=>{let [fg,bg,g]=paint[caps.get(id)?.group]||paint.website;if(id==='multilingual')[fg,bg]=['#3266c7','#e4efff'];if(id==='advertising')[fg,bg]=['#bc3f73','#ffe7f3'];return `<span class="ico ${big?'bigico':''}" style="--color:${fg};--tint:${bg}">${ic(custom[id]||g,big?25:19)}</span>`}
const b=(act,label,cl='btn',title='')=>`<button type="button" class="${cl}" data-action="${esc(act)}" ${title?'title="'+esc(title)+'" aria-label="'+esc(title)+'"':''}>${label}</button>`
const sq=(a,i,t)=>b(a,ic(i),'square',t)
const tabs=(prefix,values,val)=>`<div class="tabs">${values.map(([id,label])=>b(prefix+':'+id,label,id===val?'active':'')).join('')}</div>`
const opt=(arr,v)=>arr.map(([k,t])=>`<option value="${esc(k)}" ${k===v?'selected':''}>${esc(t)}</option>`).join('')
const options=v=>opt([...c.presets.slice(-1),...c.presets.slice(0,-1)].map(p=>[p.id,p.id==='general'?'All businesses':p.label]),v)
const price=n=>n.consult||n.price==null?'Consultation':money(n.price)+(n.monthly?' / mo':'')
const label=k=>caps.get(k)?.label||k
const host=globalThis.SV_HOST||'private'
const key='sv.scope.v1.'+host
let conversation=0,s=blank(),focusId='website',page='scope',libMode='features',group='',q='',phone=false,side='map',mobile='chat',scale=1,pan=[0,0],history=[],talk=[],sessionSaved=false,observer,busy=false,caseLink=null,samples=[],draft='',notes='',sectionQuery=''
try{let stored=JSON.parse(localStorage.getItem(key));if(stored){s=normalize(stored);sessionSaved=true}}catch{}
const p=()=>compile(s)
function save(){try{localStorage.setItem(key,JSON.stringify(s));sessionSaved=true}catch{sessionSaved=false}}
let timer
function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,4200)}
function change(fn,message){
 const before=structuredClone(s)
 try{fn(s);s=normalize(s);s.rev++;history.push(before);if(history.length>35)history.shift();save();if(message)toast(message);return true}
 catch(e){s=before;toast(e.message);if($('modal').open){const m=$('problem');if(m){m.textContent=e.message;m.hidden=false}}return false}
}
function dl(filename,txt,type){const url=URL.createObjectURL(new Blob([txt],{type})),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function modal(title,content){$('modal').dataset.view='';$('modal').innerHTML=`<div class="between dlgTop"><h2>${esc(title)}</h2>${sq('close','close','Close dialog')}</div><div class="dlgBody"><div class="dangerBox" id="problem" hidden></div>${content}</div>`;if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0}
function close(){$('modal').close()}
function nav(){
 $('nav').innerHTML=[['scope','map','Scope map'],['build','site','Website studio'],['review','review','Review']].map(([id,i,l])=>b('tab:'+id,ic(i)+l+(id==='review'&&p().all.length?' <em>'+p().all.length+'</em>':''),page===id?'current':'')).join('')
 $('tools').innerHTML=`<span class="saveState">${ic(sessionSaved?'save':'file',16)} ${sessionSaved?'Saved locally':'Local draft'}</span>${history.length?sq('undo','undo','Undo change'):''}${b('project',ic('sliders')+'<span class="projectText">Project</span>','btn','Project settings')}${sq('more','more','Project menu')}`
}
const suggestedOrder=['website','restaurant-menu','table-reservations','crm','voice-receptionist','local-seo','appointments','online-intake','analytics','payments','ecommerce','web-chat','quotes','hosting']
function moduleButton(id,cls='add'){
 const plan=p(),added=plan.all.includes(id),included=plan.included.includes(id)
 return b('toggle:'+id,ic(added||included?'check':'plus',16),cls+(added||included?' added':''),(plan.auto.includes(id)?'Required module':included?'Included':added?'Remove':'Add')+' '+label(id))
}
function library(){
 const plan=p(),filter=fold(q)
 const ids=unique([...(s.industry==='general'?[]:preset(s.industry).capabilities),...suggestedOrder,...[...caps.keys()].sort()]).filter(k=>{
 const n=caps.get(k);return(!group||group===n.group)&&(libMode!=='selected'||plan.all.includes(k))&&(!filter||fold([k,n.label,n.title,...n.keywords].join(' ')).includes(filter))})
 return `<div class="libTop stack"><div class="between"><h2>Modules</h2><span class="pill">${c.items.length}</span></div><label class="search">${ic('search',17)}<input id="query" type="search" value="${esc(q)}" placeholder="Search modules" aria-label="Search modules"></label>${tabs('lib',[['features','Browse'],['selected','Selected ('+plan.all.length+')']],libMode)}<select id="group" aria-label="Module category">${opt([['','All categories'],...c.groups.map(g=>[g.id,g.title])],group)}</select></div><div id="list" class="scroll lib">${ids.map(id=>`<div class="mod ${focusId===id?'active':''}">${b('focus:'+id,icon(id)+`<span class="cut">${label(id)}<small>${plan.auto.includes(id)?'Required':plan.included.includes(id)?'Included':price(caps.get(id))}</small></span>`,'name')}${moduleButton(id)}</div>`).join('')||'<p class="inner muted">No matching modules. Browse all categories or add a module to your scope.</p>'}</div><div class="bottom">${b('sections',ic('layers')+'Page sections <span class="pill">'+c.sections.length+'</span>','full')}</div>`
}
function relationSet(id){let list=links(id)
 if(id==='website')list.sort((a,b)=>['local-seo','visual-editor','analytics','content-program','multilingual','accessibility','advertising'].indexOf(a.id)-['local-seo','visual-editor','analytics','content-program','multilingual','accessibility','advertising'].indexOf(b.id))
 return list
}

let overview=false
function scopeTree(){
 const plan=p(),all=unique([...plan.all,...plan.included,...s.existing])
 const groupList=c.groups.filter(g=>all.some(k=>caps.get(k).group===g.id))
 const sectionNames=id=>(SV.modulesToSections[id]||[]).filter(k=>plan.page.includes(k)).map(k=>sections.get(k).name)
 const treeItem=id=>{
 const connections=links(id).filter(e=>all.includes(e.id))
 const rel=connections.map(e=>b('info:'+e.id,esc(e.label+' · '+label(e.id)),'chip',e.note||e.label)).join('')
 const pages=sectionNames(id)
 return `<div class="twig"><div class="between">${b('info:'+id,icon(id)+esc(label(id)),'name')}${s.existing.includes(id)?b('existing:'+id,'In place ×','chip'):moduleButton(id)}</div><p>${esc(caps.get(id).summary)}</p>${rel?'<div class="row wrap">'+rel+'</div>':''}${pages.length?'<small>Page · '+esc(pages.join(', '))+'</small>':''}</div>`
 }
 return `<div class="tree scroll"><div class="between wrap">${b('graph',ic('map')+'Explore links','chip')}${b('whole',ic('layers',16)+'Selections','chip')}</div><div class="trunk"><b>${esc(s.name||'My project')}</b><small>${plan.all.length} selected · ${total(plan)}</small></div>
 ${groupList.map(g=>`<div class="limb"><h3>${esc(g.title)}</h3>${all.filter(k=>caps.get(k).group===g.id).map(treeItem).join('')}</div>`).join('')||'<p class="notice">Select modules to see your full project here. Each branch groups related services.</p>'}
 ${plan.page.length?'<div class="limb"><h3>Website sections</h3><div class="twig row wrap">'+plan.page.map(k=>b('sections',esc(sections.get(k).name),'chip')).join('')+'</div></div>':''}
 <p class="muted">Branches group services by category. Each connection label describes the catalog relationship.</p></div>`
}
function starter(){
 const ids=unique([...preset(s.industry).capabilities,...p().suggested]).filter(k=>p().suggested.includes(k)).filter(k=>!s.excluded.includes(k)&&!s.existing.includes(k)&&!p().included.includes(k)&&!p().all.includes(k)).slice(0,6)
 modal('Recommended for '+preset(s.industry).label.toLowerCase(),`<div class="stack"><p class="muted">Choose only what you need. Required dependencies are added with their parent. Check your estimate before continuing.</p>${ids.map(k=>suggestion(k)).join('')||'<p>All available suggestions have been reviewed.</p>'}<div class="between wrap"><b>${total(p())}</b>${b('tab:build','Open website studio','btn primary')}</div></div>`)
 $('modal').dataset.view='starter'
}

function canvas(){
 if(overview)return scopeTree()
 const plan=p(),n=caps.get(focusId),focus=focusId,rel=relationSet(focus)
 const fallback=unique([...plan.suggested,...suggestedOrder]).filter(k=>k!==focus&&!rel.some(r=>r.id===k)&&!s.excluded.includes(k))
 if(!rel.length)rel.push(...fallback.slice(0,4).map(id=>({id,label:'Suggested',kind:'suggested'})))
 const compact=matchMedia('(max-width:570px)').matches
 const data=rel.slice(0,8),lines=[],nodes=[]
 const current=plan.all.includes(focus)
 const renderNode=(id,x,y,mid=false,r={})=>{
 const on=plan.all.includes(id)||plan.included.includes(id),node=caps.get(id)
 let info=plan.included.includes(id)?'Included':plan.auto.includes(id)?'Required':on?'Selected':r.label||'Explore'
 return `<div class="node ${on?'picked':''} ${mid?'center':''}" style="left:${x}px;top:${y}px">${b('info:'+id,icon(id)+`<span><b>${node.label}</b>${mid?'':'<small>'+info+'</small>'}</span>`,'label',node.title)}${moduleButton(id)}${mid?'<div class="status"><span>'+price(node)+'</span><span>'+info+'</span></div>':''}</div>`}
 const len=data.length
 data.forEach((r,i)=>{
  const left=i%2===0,count=left?Math.ceil(len/2):Math.floor(len/2),j=Math.floor(i/2)
  const x=compact?(left?265:495):left?118:642, y=compact?(j<Math.ceil(count/2)?280-143-(Math.ceil(count/2)-1-j)*100:280+143+(j-Math.ceil(count/2))*100):count===1?280:280+(j-(count-1)/2)*(count===4?131:count===3?167:207)
  const sign=left?-1:1, start=380+sign*109, end=x-sign*103
  const cls=plan.all.includes(r.id)&&current?'on':['requires','included','needs-unless-existing'].includes(r.kind)?'strong':''
  const color=cls==='on'?'#15947a':cls?'#7569f3':'#b4b1ce'
  if(compact)lines.push(`<path class="wire ${cls}" d="M380,280 Q380,${y} ${x},${y}"/>`)
  else lines.push(`<path class="wire ${cls}" d="M${start},280 C${start+sign*45},280 ${end-sign*42},${y} ${end},${y}"/><circle cx="${end}" cy="${y}" r="5" fill="${color}"/>`)
  nodes.push(renderNode(r.id,x,y,false,r))
 })
 return `<div class="between canvasTop"><div class="row">${b('starter',ic('layers',16)+'Suggestions','chip')}</div>${b('graph',ic('map',16)+'My map · '+plan.all.length,'chip')}</div><div class="surface" id="surface"><div class="scene" id="scene"><svg class="wires" viewBox="0 0 760 560" width="760" height="560" aria-hidden="true">${lines.join('')}</svg>${nodes.join('')}${renderNode(focus,380,280,true)}</div></div><div class="between canvasEnd"><div class="legend"><span><i></i>Dependency</span><span><i class="dash"></i>Optional</span><span><i class="on"></i>Selected</span></div><div class="zoom">${b('minus',ic('minus',16),'','Zoom out')}<small id="level"></small>${b('plus',ic('plus',16),'','Zoom in')}${b('fit',ic('fit',17),'','Fit map')}</div></div>`
}
function fit(){
 if(!$('surface'))return
 const {clientWidth:w,clientHeight:h}=$('surface')
 let f=Math.max(.4,Math.min((w-10)/760,(h-100)/540,1.35))
 if(w<540)f=Math.max(.36,Math.min((w-6)/480,(h-110)/600,1.08))
 const z=f*scale
 $('scene').style.transform='translate(calc(-50% + '+pan[0]+'px),calc(-50% + '+pan[1]+'px)) scale('+z+')'
 $('level').textContent=Math.round(z*100)+'%'
}
function panMap(){const el=$('surface');observer?.disconnect();if(!el)return;observer=new ResizeObserver(fit);observer.observe(el);fit()
 let start
 el.onpointerdown=e=>{if(e.target.closest('button'))return;start=[e.clientX-pan[0],e.clientY-pan[1]];el.setPointerCapture(e.pointerId);el.classList.add('dragging')}
 el.onpointermove=e=>{if(!start)return;pan=[Math.max(-600*scale,Math.min(600*scale,e.clientX-start[0])),Math.max(-430*scale,Math.min(430*scale,e.clientY-start[1]))];fit()}
 el.onpointerup=el.onpointercancel=()=>{start=null;el.classList.remove('dragging')}
}
function total(plan){return money(plan.once)+(plan.monthly?' + '+money(plan.monthly)+'/mo':'')+(plan.review.length?' *':'')}
function detail(){
 const plan=p(),id=focusId,n=caps.get(id),active=plan.all.includes(id),linked=relationSet(id)
 return `<div class="inner scroll grow"><div class="between">${icon(id,true)}<span class="pill ${active?'ok':'lilac'}">${plan.auto.includes(id)?'Required':plan.included.includes(id)?'Included':active?'Selected':'Module details'}</span></div>
 <h2 class="infoTitle">${esc(n.title)}</h2><p>${esc(n.summary)}</p>
 <div class="between" style="margin:15px 0"><div class="infoPrice">${n.consult?'Consultation':'<small class="muted">From </small>'+price(n)}</div></div>
 ${b('toggle:'+id,ic(active?'check':'plus',17)+(plan.auto.includes(id)?'Required by scope':plan.included.includes(id)?'Included':active?'Remove module':'Add to scope'),'btn full '+(active?'soft':'primary'))}
 ${plan.auto.includes(id)?'<p class="meta">Required by '+plan.why[id].map(label).join(', ')+'</p>':''}
 <details><summary>What’s included</summary><p>${esc(n.unit)}</p>${n.parts.length?'<p><b>Building blocks</b><br>'+esc(n.parts.map(a=>a.title).join(' · '))+'</p>':''}${n.skills.length?'<p><b>Skills</b><br>'+esc(n.skills.join(' · '))+'</p>':''}<p>${esc(n.check)}</p></details>
 <div class="hair"></div><div class="between subhead"><h3>Connections</h3><span class="pill">${linked.length}</span></div>
 ${linked.map(l=>`<div class="row">${b('info:'+l.id,icon(l.id)+`<span>${label(l.id)}<small>${l.label}</small></span>`,'related grow',l.note||l.label)}${moduleButton(l.id)}</div>`).join('')||'<p>Runs independently. The map shows optional suggestions.</p>'}
 <div class="hair"></div><details><summary>Inputs to prepare</summary><ul>${n.inputs.map(t=>'<li>'+esc(t)+'</li>').join('')}</ul></details></div>
 <div class="bottom"><div class="between"><span class="muted">${plan.all.length} in scope</span><b>${total(plan)}</b></div>${plan.review.length?'<small>* Some items need review</small>':''}${b('tab:review','Review scope','btn dark')}</div>`
}
function scope(){
 return `<div class="screen"><div class="between bar"><div class="title"><h1>${s.name?esc(s.name):'Build your scope'}</h1><p>Explore a module to see how it connects. Use + to add it to your project.</p></div><div class="row"><select id="industry" aria-label="Industry recommendations">${options(s.industry)}</select>${b('tab:build',ic('site')+'Build website','btn primary')}</div></div>
 <div class="mobileOnly switcher">${tabs('side',[['browse','Modules'],['map','Map'],['details','Details']],side)}</div>
 <div class="layout"><aside class="library ${side==='browse'?'shown':''}" id="library">${library()}</aside><section aria-label="Module map" class="canvas ${side==='map'?'shown':''}">${canvas()}</section><aside class="detail ${side==='details'?'shown':''}">${detail()}</aside></div></div>`
}
function suggestion(id,why=''){
 const n=caps.get(id),on=p().all.includes(id)
 return `<div class="row srow">${icon(id)}<div class="grow"><b>${n.label}</b><small class="cut">${on?'Selected':price(n)}</small></div>${moduleButton(id)}</div><p class="muted" style="margin-top:4px">${esc(why||n.summary)}</p>`
}
function builder(){
 const plan=p(),rec=plan.suggested.filter(k=>!talk.at(-1)?.ids?.includes(k)).slice(0,3)
 const advice=plan.all.length?'Your site draft follows the selected modules. Choose a suggestion or describe what to change.':'Describe your business or paste its website address. I’ll suggest modules for you to approve.'
 return `<div class="studio"><div class="mobileOnly switcher">${tabs('mobile',[['chat','Chat'],['preview','Website preview']],mobile)}</div>
 <aside class="talk ${mobile==='chat'?'shown':''}"><div class="top between"><h2 class="row">${ic('chat',21)}Survibe chat</h2>${b('whole',plan.all.length+(plan.all.length===1?' module':' modules'),'chip')}</div>
 <div class="chat scroll" id="chat">
 <div class="bubble"><span class="pill lilac">Scope assistant</span><div style="margin:12px 0">${advice}</div>${!talk.length?b('example','Try a restaurant brief','chip')+'<p class="muted minor">You can set the business name, headline or style in chat. Try “Set name to Studio Luma” or “Set style to minimal”.</p>':''}</div>
 ${talk.map(m=>`<div class="bubble ${m.me?'me':''}">${esc(m.text)}${(m.ids||[]).length?'<div class="stack">'+m.ids.map(id=>suggestion(id)).join('')+'</div>':''}${(m.remove||[]).filter(id=>plan.all.includes(id)).map(id=>'<div class="row">'+b('toggle:'+id,'Remove '+label(id),'btn')+'</div>').join('')}</div>`).join('')}
 ${busy?'<div class="notice">Waiting for the configured assistant…</div>':''}
 <div class="between"><b>Recommended</b>${b('tab:scope','See map','link')}</div>
 <div class="stack" style="margin-bottom:10px">${rec.map(id=>suggestion(id)).join('')||'<p class="muted">No further suggestions for this selection.</p>'}</div></div>
 <form id="say" class="compose"><div class="entry"><textarea id="message" rows="2" maxlength="1600" placeholder="Describe your business or ask for a module…" aria-label="Message Survibe">${esc(draft)}</textarea><div class="between"><span class="muted">${['connect','growth','kit'].includes(host)?'<label><input id="ai" type="checkbox"> Use configured AI</label>':'Local planner · EN / LT'}</span>${b('send','Send '+ic('send',15),'btn primary')}</div></div></form></aside>
 <section class="preview ${mobile==='preview'?'shown':''}"><div class="top between"><div class="row">${b('project',ic('edit',16)+'Edit brief','chip')}<select id="style" aria-label="Design direction">${opt([['editorial','Editorial'],['contrast','Contrast'],['minimal','Minimal']],s.style)}</select></div>
 <div class="row">${b('device',ic(phone?'desktop':'phone',18),'square',phone?'Desktop preview':'Phone preview')}${b('sections',ic('layers',17)+'Sections','btn')}${b('tab:review','Review','btn primary')}</div></div>
 <div class="frame ${phone?'phone':''}">${plan.all.length?'<iframe title="Website design preview" sandbox="allow-scripts allow-forms" referrerpolicy="no-referrer" id="frame"></iframe>':'<div class="empty">'+icon('website',true)+'<h2>Your preview starts here</h2><p>Select a module to generate your first design.</p>'+b('toggle:website','Add website','btn primary')+'</div>'}</div>
 <div class="bottom between"><span class="meta muted">Design draft · Sample content · Integrations pending</span><div class="row">${b('samples',ic('review',16)+'Tests ('+samples.length+')','chip')}${plan.all.length?b('html',ic('download',16)+'HTML','chip'):''}</div></div></section></div>`
}
function whole(){
 const plan=p()
 const row=id=>`<div class="line"><div class="between">${b('info:'+id,icon(id)+esc(label(id)),'name')}<div class="row"><b>${plan.included.includes(id)?'Included':price(caps.get(id))}</b>${moduleButton(id)}</div></div>${plan.why[id]?'<small>Required by '+plan.why[id].map(label).join(', ')+'</small>':''}</div>`
 const pending=plan.needs.map(id=>`<div class="notice">Do you already have ${label(id)}?<div class="row wrap">${b('existing:'+id,'Already have it','link')}${b('toggle:'+id,'Add module','link')}</div></div>`).join('')
 return `<div class="stack"><div class="between"><h2>Selected modules</h2><span class="pill">${plan.all.length}</span></div>${plan.all.map(row).join('')||'<p>Use the map or chat to add your first module.</p>'}
 ${plan.included.filter(id=>!plan.all.includes(id)).map(id=>'<div class="between"><span>'+label(id)+'</span><span class="pill ok">Included</span></div>').join('')}
 ${pending}${s.existing.map(id=>b('existing:'+id,ic('close',14)+'Already in place · '+label(id),'chip')).join('')}
 ${s.excluded.length?'<details><summary>Excluded ('+s.excluded.length+')</summary><div class="row wrap">'+s.excluded.map(k=>b('allow:'+k,'Allow '+label(k),'chip')).join('')+'</div></details>':''}
 ${plan.conflicts.length?'<p class="dangerBox">Resolve conflicting exclusions before delivery — '+plan.conflicts.map(label).join(', ')+'</p>':''}</div>`
}
function review(){
 const plan=p(),human=plan.review.map(k=>label(k)+' · '+(caps.get(k).runtime[s.runtime]==='adapter-required'?'runtime adapter needed':'consultation')).join(' / ')
 const check=plan.blocks.length?window.svAudit?.(plan.blocks):null
 return `<div class="review"><div class="between wrap"><div><h1>Review your scope</h1><p style="margin-top:7px">${esc(s.name||'Untitled project')} · ${esc(preset(s.industry).label)} · Revision ${s.rev}</p></div>${b('project',ic('edit')+'Edit brief')}</div>
 <div class="reviewGrid"><div class="stack"><article class="panel">${whole()}</article>
 <article class="panel stack"><h2>Website plan</h2><p>${plan.page.length} sections · ${s.style} design</p><div class="row wrap">${plan.page.map(k=>'<span class="pill">'+esc(sections.get(k).name)+'</span>').join('')}</div>
 ${b('sections','Edit page sections','btn')}${check?'<div class="notice"><b>Survibe composition check · '+check.score+'/100</b><p>'+esc(check.findings.map(f=>f.title).join(' · ')||'No composition warnings')+'</p><small>Checks page structure only.</small></div>':''}
 <details><summary>Connections and delivery checks</summary>${plan.all.map(k=>{const n=caps.get(k);return '<p><b>'+n.label+'</b><br>'+esc(n.parts.map(a=>a.title).join(' · ')||'Scope review')+'<br>'+esc(n.check)+'</p>'}).join('')}</details>
 <details><summary>Search visibility</summary><p>Review page titles, descriptions, headings and business details. The downloaded draft is marked noindex. Check the live domain, sitemap, canonical URLs, language and search access before launch.</p></details></article></div>
 <div class="stack"><article class="panel stack"><h2>Starting estimate</h2><div class="amount">${money(plan.once)}</div><p class="muted">One-time services · ${money(plan.monthly)} monthly</p>
 <label class="formlabel">Deployment target<select id="runtime">${opt([['node','Node.js'],['php','PHP / shared hosting']],s.runtime)}</select></label>
 ${human?'<div class="dangerBox">'+esc(human)+'</div>':''}
 <p class="muted">Consultation items are excluded from totals. Final pricing depends on scope, hosting, provider costs, taxes and approval. No payment is taken here.</p>
 ${plan.all.length&&!plan.all.includes('website')?'<div class="notice">A new website is not selected. Your preview can guide integration with an existing site.</div>':''}
 ${host==='kit'?b('agents',ic('map')+'Plan with Survibe agents'):''}${b('callback','Prepare a callback request','btn primary')}${b('export',ic('download')+'Export project')}${b('print','Print proposal')}${host==='growth'?b('case','Sync with Growthfinal','btn dark'):''}${['kit','connect'].includes(host)?b('handoff','Continue in Connect','btn dark')+(plan.all.length?b('native','Preview Connect components','btn'):''):''}</article>
 <article class="panel stack"><h3>Before launch</h3><p class="muted">Confirm ownership, domain and content rights. Test each form with staff and verify integrations before publication.</p>${plan.all.length?b('html','Download HTML draft','link'):''}${b('tab:build','Open website studio','link')}</article></div></div></div>`
}
function update(scroll=false){
 const mapOffset=document.querySelector('.tree')?.scrollTop||0,old=$('list')?.scrollTop||0,detail=document.querySelector('.detail .inner')?.scrollTop||0
 if($('message'))draft=$('message').value
 $('root').innerHTML=page==='scope'?scope():page==='build'?builder():review()
 nav();panMap();if(document.querySelector('.tree'))document.querySelector('.tree').scrollTop=mapOffset
 if($('frame'))$('frame').srcdoc=markup(s,true)
 if($('list')&&!scroll)$('list').scrollTop=old
 if(document.querySelector('.detail .inner')&&!scroll)document.querySelector('.detail .inner').scrollTop=detail
 if($('chat')&&talk.length){const target=$('chat').querySelector('.me:last-of-type')||[...$('chat').querySelectorAll('.me')].at(-1);if(target)$('chat').scrollTop+=target.getBoundingClientRect().top-$('chat').getBoundingClientRect().top-10}
 if(scroll)window.scrollTo(0,0)
}
function project(){
 const fields=[['name','Business name','Your brand',64],['city','Location','City or service area',55],['url','Existing website','https://example.com',260],['pitch','Short description','What do you offer?',260]]
 modal('Project settings',`<form class="stack" id="brief">${fields.map(([id,title,ph,len])=>`<label class="formlabel">${title}<input id="f-${id}" class="field" placeholder="${ph}" maxlength="${len}" value="${esc(s[id])}"></label>`).join('')}<label class="formlabel">Business type<select id="f-industry">${options(s.industry)}</select></label><p class="muted">Brief and scope save in this browser when storage is available. The website address is a reference. No crawl runs here.</p><button class="btn primary">Save changes</button></form>`)
}
function sectionEditor(){
 const pageList=p().page
 const active=pageList.map((id,i)=>{const a=sections.get(id);return `<div class="srow"><div class="between"><b>${esc(a.name)}</b><div class="row">${i?sq('up:'+id,'up','Move up'):''}${i<pageList.length-1?sq('down:'+id,'down','Move down'):''}${sq('hide:'+id,'close','Remove section')}</div></div><div class="between wrap" style="margin-top:9px"><select aria-label="${esc(a.name)} style" class="grow" data-variant="${id}">${opt(a.variants.map(v=>[v.id,v.label]),s.variants[id]||'a')}</select>${b('copy:'+id,'Edit title','chip')}</div></div>`}).join('')
 const others=c.sections.filter(n=>!pageList.includes(n.id)).map(n=>`<div class="row line"><div class="grow"><b>${esc(n.name)}</b><p class="muted">${esc(n.purpose)}</p></div>${b('section:'+n.id,ic('plus')+'Add','chip')}</div>`).join('')
 modal('Page sections',`<p>${c.sections.length} Connect sections · ${c.sections.reduce((sum,n)=>sum+n.variants.length,0)} variants</p><p class="muted minor">Adding a section is a design choice. Business services and live integrations are scoped separately.</p><div class="actions" style="margin:13px 0">${b('finish','Preview changes','btn primary')}</div>${pageList.length?'<details open><summary>On your page · '+pageList.length+'</summary><div style="margin-top:10px" class="stack">'+active+'</div></details>':''}<div class="hair"></div><h3>Available sections</h3>${others}`)
}
async function post(path,body,method='POST'){
 const r=await fetch(path,{method,headers:{'Content-Type':'application/json'},credentials:'same-origin',redirect:'error',body:method==='GET'?undefined:JSON.stringify(body)})
 if(!r.ok)throw Error(r.status===409?'This record changed. Load it again before saving.':r.status===403||r.status===401?'Sign in to an authorized workspace before continuing.':'The connected service is unavailable. Your local draft is unchanged.')
 return r.json()
}
async function say(){
 if(busy)return
 const msg=$('message').value.trim().slice(0,1600);if(!msg)return
 const useAI=$('ai')?.checked
 const intent=interpret(msg,s)
 $('message').value='';draft=''
 const removable=intent.no.filter(k=>p().all.includes(k))
 change(x=>{x.industry=intent.industry;if(intent.edits){const {headline,...fields}=intent.edits;Object.assign(x,fields);if(headline)x.copy.hero=headline}if(intent.url)x.url=intent.url;x.excluded=unique([...x.excluded,...intent.no.filter(k=>!p().all.includes(k))])})
 talk.push({text:msg,me:true},{text:intent.message,ids:intent.yes,remove:removable})
 if(talk.length>30)talk=talk.slice(-30)
 if(!useAI){update();return}
 const thread=conversation;busy=true;update()
 try{
  const result=host==='growth'?await post('/api/studio',{message:msg,selection:s.explicit,industry:s.industry,useAi:true}):await post('/api/ai/chat',{system:'Advise on the scope. Do not promise actions, quotes or deployment. Return a short suggestion only.',messages:[{role:'user',content:msg+' Current selection: '+s.explicit.join(', ')}]})
  if(thread!==conversation)return
  const answer=result.plan?.reply||result.reply
  if(typeof answer!=='string')throw Error('No additional answer.')
  talk.push({text:answer.slice(0,1600),ids:(result.plan?.understood?.modules||[]).filter(k=>caps.has(k)&&!s.excluded.includes(k))})
 }catch{if(thread===conversation)talk.push({text:'The connected assistant could not answer. Check your signed-in session and provider settings. Local suggestions remain available.'})}finally{busy=false;update()}
}

function fail(err){if($('modal').open&&$('problem')){$('problem').hidden=false;$('problem').textContent=err.message}else toast(err.message)}
function snapshot(){return {...s,plan:p()}}
function showAll(){modal('Your scope',whole()+'<div class="between minor"><b>'+total(p())+'</b>'+b('tab:review','Review scope','btn primary')+'</div>')}
function redraw(){const opened=$('modal').open;update();if(opened)$('modal').dataset.view==='starter'?starter():showAll()}
function restore(x){const obj=normalize(x);if(change(a=>Object.assign(a,obj,{rev:a.rev}))) {conversation++;talk=[];samples=[];draft='';if($('message'))$('message').value='';focusId=s.explicit[0]||'website';overview=false;q=group='';libMode='features';page='scope';side='map';scale=1;pan=[0,0];close();update(true)}}
function menu(){modal('Project menu',`<div class="stack">${b('project','Edit business details')}${b('export','Export project JSON')}${b('import','Open a saved project')}${b('reset','Start a new project')}${host==='growth'?'<a class="btn" href="/app">Growthfinal workspace</a>':['connect','kit'].includes(host)?'<a class="btn" href="/?workspace=connect#/">Connect workspace</a>'+(host==='kit'?'<a class="btn" href="/receptionist">Receptionist</a>':''):''}<p class="muted">Only the brief, selections and design settings are saved locally. Chat history and preview tests stay in this tab until it reloads. Export a copy before switching devices.</p></div>`)}
function syncView(data){
 if(!data.business?.id)throw Error('Missing business.')
 caseLink=data
 const old=data.case
 modal('Growthfinal business case',`<div class="stack"><h3>${esc(data.business.name)}</h3><p>${esc(data.business.id)} · ${old?'Revision '+Number(old.revision):'No case yet'}</p><p>Saved selection · ${esc(old?.selection.explicit.map(label).join(', ')||'None')}</p><p>Local selection · ${esc(s.explicit.map(label).join(', ')||'None')}</p><p class="muted">Sync transfers selected services, existing services and runtime only. The site design and chat stay here. Saving replaces the recorded selection.</p>${old?b('readcase','Use saved selection here'):''}${data.canOperate?b(old?'savecase':'opencase',old?'Replace selection in this case':'Create empty case','btn primary'):'<p>Read-only access</p>'}</div>`)
}
async function caseAction(cmd){
 if(host!=='growth')return
 const path='/api/business-cases'
 if(cmd==='case'){caseLink=null;modal('Connect a business case','<form id="lookup" class="stack"><label class="formlabel">Saved business ID<input id="bid" class="field" required maxlength="200"></label><button class="btn primary">Load existing record</button></form>');return}
 if(cmd==='lookup'){syncView(await post(path+'?businessId='+encodeURIComponent($('bid').value.trim()),null,'GET'));return}
 const {business,case:old,canOperate}=caseLink
 if(cmd==='readcase'&&old){if(change(x=>{x.explicit=old.selection.explicit;x.existing=old.selection.existing;x.excluded=[];x.runtime=old.runtime})){close();update();toast('Selection loaded.')}return}
 if(!canOperate)return
 const body={businessId:business.id,attribution:'creator'}
 if(cmd==='opencase'&&!old)syncView(await post(path,{...body,command:'open'}))
 if(cmd==='savecase'&&old){
 if(!s.explicit.length||s.explicit.length>62||s.existing.length>62||p().conflicts.length)throw Error('Choose 1–62 services without conflicting exclusions for this version of Growthfinal.')
 const data=await post(path,{...body,command:'save-selection',revision:old.revision,runtime:s.runtime,direction:old.direction,selection:{explicit:s.explicit,existing:s.existing}})
 close();toast('Case saved at revision '+data.case.revision)
 }
}
function connectImport(){
 if(!['connect','kit'].includes(host))return
 const plan=p()
 const brief=[s.pitch,s.url,'Industry — '+preset(s.industry).label,'Services — '+plan.all.map(label).join(', '),'Existing — '+s.existing.map(label).join(', '),'Exclude — '+s.excluded.map(label).join(', '),'Page — '+plan.blocks.map(t=>t.moduleId+'/'+t.variantId+(s.copy[t.moduleId]?' ('+s.copy[t.moduleId]+')':'')).join(', '),'Design — '+s.style,'Runtime — '+s.runtime].filter(Boolean).join('\n')
 sessionStorage.setItem('survibe.handoff.v1',JSON.stringify({name:s.name,city:s.city,pitch:s.pitch,brief}))
 location.assign('/?workspace=connect&scope=1#/build/brief')
}
function editSections(fn){
 const top=$('modal').scrollTop
 if(change(fn)){update();sectionEditor();$('modal').scrollTop=top}
}
document.addEventListener('click',async e=>{
 const btn=e.target.closest('button[data-action]')
 if(!btn)return
 const [cmd,id]=btn.dataset.action.split(':')
 try{
 switch(cmd){
 case 'close':return close()
 case 'tab':close();page=id;mobile='chat';return update(true)
 case 'side':side=id;return update()
 case 'mobile':mobile=id;return update()
 case 'lib':libMode=id;return update(true)
 case 'info':case 'focus':close();focusId=id;overview=false;page='scope';side='details';scale=1;pan=[0,0];update();if(document.querySelector('.detail .inner'))document.querySelector('.detail .inner').scrollTop=0;return
 case 'toggle':if(change(x=>toggle(x,id))){redraw();if(page==='build'&&p().all.length&&matchMedia('(max-width:980px)').matches)toast('Draft updated. Open Website preview to see it.')}return
 case 'existing':if(change(x=>{x.existing=x.existing.includes(id)?x.existing.filter(k=>k!==id):unique([...x.existing,id]);x.excluded=x.excluded.filter(k=>k!==id)}))redraw();return
 case 'allow':if(change(x=>x.excluded=x.excluded.filter(k=>k!==id)))redraw();return
 case 'graph':overview=!overview;return update()
 case 'starter':return starter()
 case 'whole':return showAll()
 case 'fit':scale=1;pan=[0,0];return fit()
 case 'minus':case 'plus':scale=Math.min(2.4,Math.max(.6,scale*(cmd==='plus'?1.18:1/1.18)));return fit()
 case 'project':return project()
 case 'more':return menu()
 case 'reset':return modal('Start over?','<div class="stack"><p>This replaces your current local draft and clears this conversation. Save a copy first to keep it.</p>'+b('export','Export project')+b('blank','Start fresh','btn primary')+'</div>')
 case 'blank':return restore(blank())
 case 'undo':if(history.length){const prior=history.pop();prior.rev=s.rev+1;s=prior;save();update();toast('Previous project settings restored.')}return
 case 'send':return await say()
 case 'example':$('message').value='I need a restaurant website with a menu, table reservations and no payments.';return await say()
 case 'device':phone=!phone;return update()
 case 'sections':return sectionEditor()
 case 'section':if(!p().all.length)throw Error('Select a module on the scope map before editing the page.');return editSections(x=>{x.extra=unique([...x.extra,id]);x.hidden=x.hidden.filter(k=>k!==id);const arr=p().page.filter(k=>k!==id);arr.splice(id==='site-header'||id==='announcement-bar'?0:arr.includes('site-footer')?arr.indexOf('site-footer'):arr.length,0,id);x.order=arr})
 case 'hide':if(p().page.length===1)throw Error('Keep at least one page section.');return editSections(x=>{x.extra=x.extra.filter(k=>k!==id);x.hidden=unique([...x.hidden,id]);x.order=x.order.filter(k=>k!==id)})
 case 'up':case 'down':return editSections(x=>{const arr=p().page,i=arr.indexOf(id),j=i+(cmd==='up'?-1:1);if(i<0||j<0||j>=arr.length)return;[arr[i],arr[j]]=[arr[j],arr[i]];x.order=arr})
 case 'copy':return modal('Edit section title',`<form id="words" data-id="${id}" class="stack"><label class="formlabel">${esc(sections.get(id).name)}<input class="field" id="heading" maxlength="160" placeholder="Leave empty to restore default" value="${esc(s.copy[id])}"></label><button class="btn primary">Update section</button></form>`)
 case 'finish':close();page='build';mobile='preview';return update(true)
 case 'samples':return modal('Test requests','<p>Preview only. No form answers or contact details are stored. No live bookings, messages or charges.</p>'+samples.map(t=>'<p class="line">'+esc(t)+'</p>').join('')+(samples.length?'':'<p class="notice">Add a booking or contact form and submit a test request in the preview.</p>'))
 case 'html':if(p().all.length)dl('website-draft.html',markup(s,false),'text/html');return
 case 'export':return dl('survibe-project.json',JSON.stringify(snapshot(),null,2),'application/json')
 case 'import':return $('import').click()
 case 'print':return window.print()
 case 'agents':{
 if(host!=='kit')return
 btn.disabled=true
 try{
 const result=await post('/api/survibe/agents',{action:'plan',agent:'coordinator',query:[s.industry,s.style,...p().all.map(label),...p().page].join(' ')})
 const list=(result.skills||[]).slice(0,10)
 modal('Survibe agent plan',`<p>Ranked from your enabled local skills. Planning runs no commands.</p><div class="stack minor">${list.map(k=>'<div class="srow"><b>'+esc(k.title)+'</b><p>'+esc(k.kind)+' · '+(k.commandId?'Registered command':'Reference only')+'</p></div>').join('')}<h3>Available handoffs</h3>${(result.handoffs||[]).map(h=>'<p>'+esc(h.receiverId)+' · '+esc(h.purpose)+'</p>').join('')||'<p>None enabled</p>'}</div>`)
 }finally{btn.disabled=false}
 return
 }
 case 'native':{if(!['kit','connect'].includes(host))return;const profile=profiles[s.industry]||profiles.general;sessionStorage.setItem('survibe.components.v1',JSON.stringify({name:s.name||profile[0],city:s.city,headline:s.copy.hero||profile[1],pitch:s.pitch||profile[2],items:p().page.map(k=>[k,s.variants[k]||'a',s.copy[k]||''])}));location.assign('/survibe-design');return}
 case 'handoff':return modal('Continue in Connect','<div class="stack"><p>This opens a new Connect builder brief with your business, module choices and section plan. Further edits there can replace the active Connect build in this tab. The Survibe draft stays here.</p>'+b('openconnect','Open new brief','btn primary')+'</div>')
 case 'openconnect':return connectImport()
 case 'case':case 'savecase':case 'readcase':case 'opencase':btn.disabled=true;try{return await caseAction(cmd)}finally{btn.disabled=false}
 case 'callback':return modal('Prepare a consultation request',`<form id="request" class="stack"><p>Download your request and share it with your provider. This step does not send anything or schedule a call.</p><label class="formlabel">Preferred contact<input id="contact" class="field" required placeholder="Phone or email" maxlength="140"></label><label class="formlabel">Good times to call<input id="times" class="field" maxlength="140"></label><button class="btn primary">Download request</button></form>`)
 }
 }catch(err){fail(err)}
})
document.addEventListener('submit',async e=>{
 e.preventDefault()
 const f=e.target
 try{
 if(f.id==='say')await say()
 if(f.id==='lookup')await caseAction('lookup')
 if(f.id==='brief'&&change(x=>{for(const k of ['name','city','url','pitch','industry'])x[k]=$('f-'+k).value})){close();update()}
 if(f.id==='words')editSections(x=>x.copy[f.dataset.id]=$('heading').value)
 if(f.id==='request'){dl('consultation-request.json',JSON.stringify({request:'callback',contact:$('contact').value,times:$('times').value,project:snapshot()},null,2),'application/json');close()}
 }catch(err){fail(err)}
})
document.addEventListener('keydown',e=>{if(e.target.id==='message'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();say().catch(fail)}})
document.addEventListener('input',e=>{if(e.target.id==='query'){q=e.target.value;const pos=e.target.selectionStart;$('library').innerHTML=library();$('query').focus();$('query').setSelectionRange(pos,pos)}})
document.addEventListener('change',async e=>{
 const t=e.target
 try{
 if(t.id==='import'&&t.files[0]){const f=t.files[0];t.value='';if(f.size>150000)throw Error('Choose a project JSON file under 150 KB.');restore(JSON.parse(await f.text()))}
 if(t.id==='group'){group=t.value;update(true)}
 if(['industry','runtime','style'].includes(t.id)&&change(x=>x[t.id]=t.value))update(true)
 if(t.dataset.variant)editSections(x=>x.variants[t.dataset.variant]=t.value)
 }catch(err){fail(err)}
})
window.addEventListener('message',e=>{
 if(!$('frame')||e.source!==$('frame').contentWindow||e.data?.type!=='survibe:sample'||!p().page.includes(e.data.block))return
 samples=[new Date().toLocaleTimeString()+' · '+sections.get(e.data.block).name,...samples].slice(0,30)
 const test=document.querySelector('[data-action="samples"]');if(test)test.innerHTML=ic('review',16)+'Tests ('+samples.length+')'
 toast('Test received · No data sent')
})
update(true)
})()
