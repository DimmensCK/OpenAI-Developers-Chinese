/* Developers 中文学习文档 V8.2
 * Online and portable UI. Data is loaded from relative JSON files, so the folder is movable.
 * The large full-text index stays out of the startup path.
 */
(() => {
  'use strict';
  const $ = (q, root = document) => root.querySelector(q);
  const $$ = (q, root = document) => Array.from(root.querySelectorAll(q));
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const nfmt = n => Number(n || 0).toLocaleString('zh-CN');
  const KEY = 'openai-developers-zh-v7';
  const V6_KEY = 'openai-developers-zh-v6';
  const V5_KEY = 'openai-developers-zh-v5';
  const V4_KEY = 'openai-developers-zh-v4';
  const V3_KEY = 'openai-developers-zh-v3';
  const V2_KEY = 'openai-developers-zh-v2';
  const V1_KEY = 'openai-developers-zh-v1';
  const main = $('#main');
  main.tabIndex=-1;
  $('.skip-link')?.addEventListener('click',e=>{e.preventDefault();main.focus();main.scrollIntoView({block:'start'});});
  const state = {
    catalog:null, meta:null, pages:[], sections:[], byId:new Map(),
    tree:[], treeById:new Map(), docs:new Map(), fragments:new Map(),
    glossary:null, glossaryPromise:null, taxonomy:null, termCategories:new Map(), termExclusions:new Map(), termsByDoc:new Map(), searchPromise:null, searchRows:null,
    read:Object.create(null), recent:[], storageOK:true, migrated:false, progressBlocked:false, damagedProgress:null, progressGeneration:0,
    route:0, searchToken:0, listLimit:80, progressLimit:80, currentQuery:null, currentDoc:null
  };
  const DOC_CACHE_LIMIT=6, FRAGMENT_CACHE_LIMIT=80;
  const DOC_BATCH_SIZE=80;
  let docListObserver=null, docListFrame=0, docListScroll=null, docListGeneration=0;
  function releaseDocList(){
    docListGeneration++;
    docListObserver?.disconnect();docListObserver=null;
    if(docListFrame)cancelAnimationFrame(docListFrame);docListFrame=0;
    if(docListScroll){window.removeEventListener('scroll',docListScroll);window.removeEventListener('resize',docListScroll);docListScroll=null;}
  }
  let glossaryNavigationFrame=0, glossaryNavigationHandler=null;
  function releaseGlossaryNavigation(){
    if(glossaryNavigationFrame)cancelAnimationFrame(glossaryNavigationFrame);glossaryNavigationFrame=0;
    if(glossaryNavigationHandler){window.removeEventListener('scroll',glossaryNavigationHandler);window.removeEventListener('resize',glossaryNavigationHandler);glossaryNavigationHandler=null;}
  }
  function cacheGet(map,key){const value=map.get(key);if(value!==undefined){map.delete(key);map.set(key,value);}return value;}
  function cachePut(map,key,value,limit){map.delete(key);map.set(key,value);while(map.size>limit)map.delete(map.keys().next().value);return value;}

  function title(t=''){ document.title = (t ? t+' · ' : '')+'Developers 中文学习文档 V8.2'; }
  function toast(message){ const el=$('#toast'); el.textContent=message; el.hidden=false; clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.hidden=true,4200); }
  async function getJSON(path){ const r=await fetch(path,{cache:'no-cache'}); if(!r.ok) throw new Error(`资料读取失败（${r.status}）`); return r.json(); }
  function available(p){ return p && !['unavailable','source_failed','failed'].includes(String(p.status||'').toLowerCase()); }
  function routeDoc(id, anchor=''){ return '#/doc/'+encodeURIComponent(id)+(anchor?'?anchor='+encodeURIComponent(anchor):''); }
  function routeNode(query){ const p=new URLSearchParams(); if(query.section)p.set('section',query.section); if(query.node)p.set('node',query.node); if(query.filter)p.set('filter',query.filter); return '#/docs'+(p.toString()?'?'+p:''); }
  function sectionName(id){ return state.sections.find(s=>String(s.id)===String(id))?.title || id || '其他文档'; }
  function setNav(name){ $$('[data-nav]').forEach(a=>{const active=a.dataset.nav===name;a.classList.toggle('active',active);active?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');}); }
  function safeURL(url){ try{const u=new URL(url,location.href); return ['http:','https:','mailto:'].includes(u.protocol)?esc(u.href):'#';}catch{return '#';} }
  function empty(msg){ return `<div class="empty-state">${esc(msg)}</div>`; }
  function isId(id){ return state.byId.has(String(id)); }

  function normalizeCatalog(c){
    const pages=Array.isArray(c?.pages)?c.pages:(Array.isArray(c?.articles)?c.articles:[]);
    state.pages=pages.map((p,i)=>{ const x={...p}; x.id=String(x.id ?? x.slug ?? i); x.title=String(x.title||x.name||x.id); x.section=String(x.section||x.sectionId||'other'); x.summary=String(x.summary||'').trim(); x.status=x.status||'available'; x.pathSegments=Array.isArray(x.pathSegments)?x.pathSegments.map(String):pathSegments(x); return x; });
    state.sections=Array.isArray(c?.sections)?c.sections.map(s=>({...s,id:String(s.id),title:String(s.title||s.id)})):[];
    const found=new Set(state.sections.map(s=>s.id)); for(const p of state.pages) if(!found.has(p.section)){state.sections.push({id:p.section,title:p.section});found.add(p.section);}
    for(const p of state.pages) state.byId.set(p.id,p);
    state.tree=buildTree(state.pages); state.treeById.clear(); indexTree(state.tree);
  }
  function pathSegments(p){
    if(Array.isArray(p.pathSegments)) return p.pathSegments.map(String).filter(Boolean);
    const raw=String(p.path||p.relativePath||p.url||'').replace(/^https?:\/\/[^/]+\/?/,'').replace(/\.md(?:$|\?)/,'').replace(/^\/+|\/+$/g,'');
    const parts=raw.split('/').filter(Boolean); const at=parts.findIndex(x=>x===p.section); return (at>=0?parts.slice(at+1):parts.slice(-3)).map(x=>x.replace(/[-_]+/g,' '));
  }
  function buildTree(pages){
    const roots=[]; const by=new Map();
    for(const p of pages){ let parent=null; const segs=[p.section,...(p.pathSegments||[])]; let key=''; for(let i=0;i<segs.length;i++){ const label=String(i===0?sectionName(p.section):segs[i]||p.title); key=key?key+'/'+label:key+label; let node=by.get(key); if(!node){node={id:key,section:p.section,label,children:[],pages:[]};by.set(key,node);if(parent)parent.children.push(node);else roots.push(node);} parent=node; } (parent||{pages:[]}).pages.push(p); p.treeId=key; }
    return roots;
  }
  function indexTree(nodes){ for(const node of nodes){state.treeById.set(node.id,node);indexTree(node.children);} }
  function nodeDescendantPages(node){ if(node._allPages)return node._allPages; let out=[...node.pages]; for(const child of node.children)out=out.concat(nodeDescendantPages(child)); node._allPages=out; return out; }
  function loadTree(){
    const raw=state.catalog?.tree||state.catalog?.directoryTree; if(!Array.isArray(raw))return;
    const convert=(n,parent='')=>{const x={id:String(n.id||[parent,n.label||n.title].filter(Boolean).join('/')),section:String(n.section||n.sectionId||''),label:String(n.label||n.title||n.id),children:[],pages:[]};x.children=(n.children||[]).map(c=>convert(c,x.id));x.pages=(n.pageIds||[]).map(id=>state.byId.get(String(id))).filter(Boolean);return x;};
    const roots=raw.map(n=>convert(n)); if(roots.length){state.tree=roots;state.treeById.clear();indexTree(roots);} }
  function loadProgress(){
    const accept=raw=>{
      try{
        const p=JSON.parse(raw),read=p?.read;
        if(!read||typeof read!=='object'||Array.isArray(read))return false;
        if(!['V1','V2','V3','V4','V5','V6','V7','V7.1','V7.2','V7.3','V8.0','V8.1','V8.2'].includes(p.version))return false;
        if(p.schemaVersion!==undefined&&p.schemaVersion!=={'V1':1,'V2':2,'V3':3,'V4':4,'V5':5,'V6':6,'V7':7,'V7.1':7,'V7.2':7,'V7.3':7,'V8.0':7,'V8.1':7,'V8.2':7}[p.version])return false;
        const next=Object.create(null);
        for(const [id,v] of Object.entries(read)){
          if(typeof v!=='boolean')return false;
          if(v&&available(state.byId.get(id)))next[id]=true;
        }
        state.read=next;
        state.recent=Array.isArray(p.recent)?[...new Set(p.recent.filter(id=>typeof id==='string'&&isId(id)))].slice(0,20):[];
        return true;
      }catch{return false;}
    };
    try{
      const current=localStorage.getItem(KEY);
      if(current!==null){
        if(accept(current)){state.progressBlocked=false;state.damagedProgress=null;state.storageOK=true;return;}
        state.progressBlocked=true;state.damagedProgress=current;state.storageOK=false;
        setTimeout(()=>toast('浏览器阅读记录已损坏，原文已保留并停止自动覆盖。请到阅读进度页下载原记录或导入备份恢复。'),400);return;
      }
      for(const oldKey of [V6_KEY,V5_KEY,V4_KEY,V3_KEY,V2_KEY,V1_KEY]){
        const old=localStorage.getItem(oldKey);
        if(old&&accept(old)){state.migrated=true;const saved=persistProgress(false);if(!saved)setTimeout(()=>toast('已在当前页面迁移阅读记录，但未能保存；请立即导出进度文件。'),400);return;}
      }
    }catch{state.storageOK=false;setTimeout(()=>toast('浏览器存储暂不可用，请导出阅读进度。'),400);}
  }
  function persistProgress(notify=true){if(state.progressBlocked){state.storageOK=false;if(notify)toast('原阅读记录已损坏并受到保护；当前操作仅暂存，请到阅读进度页导出或恢复。');return false;}try{localStorage.setItem(KEY,JSON.stringify({schemaVersion:7,version:'V7',appVersion:'V8.2',updatedAt:new Date().toISOString(),read:state.read,recent:state.recent.slice(0,20)}));state.storageOK=true;return true;}catch{state.storageOK=false;if(notify)toast('浏览器未能保存记录，请导出进度文件。');return false;}}
  function touchRecent(id){state.recent=[String(id),...state.recent.filter(x=>String(x)!==String(id))].slice(0,20);}
  function toggleRead(id){const p=state.byId.get(String(id));if(!available(p))return;if(state.read[id])delete state.read[id];else{state.read[id]=true;touchRecent(id);}persistProgress();$$(`[data-read-id="${CSS.escape(String(id))}"]`).forEach(b=>updateReadButton(b,id));if(location.hash.startsWith('#/progress'))renderProgress({preserveFocus:true});if(location.hash.startsWith('#/docs'))renderDocList($('#docs-status')?.value||'all',{preserveLimit:true,preserveFocus:true});}
  function readButton(p,large=false){if(!available(p))return `<span class="read-toggle disabled" title="来源不可用，无法标为已读">—</span>`;return `<button type="button" class="${large?'button secondary small':'read-toggle'}${state.read[p.id]?' checked':''}" data-read-id="${esc(p.id)}" aria-pressed="${!!state.read[p.id]}" aria-label="${state.read[p.id]?'标为未读':'标为已读'}：${esc(p.title)}">${large?(state.read[p.id]?'✓ 已读 · 取消标记':'○ 标为已读'):(state.read[p.id]?'✓':'')}</button>`;}
  function updateReadButton(b,id){const checked=!!state.read[id];b.classList.toggle('checked',checked);b.setAttribute('aria-pressed',String(checked));b.setAttribute('aria-label',(checked?'标为未读':'标为已读')+'：'+state.byId.get(String(id)).title);b.textContent=b.classList.contains('read-toggle')?(checked?'✓':''):(checked?'✓ 已读 · 取消标记':'○ 标为已读');}
  function docRow(p){return `<div class="doc-row">${readButton(p)}<div><a class="doc-row-title" href="${routeDoc(p.id)}">${esc(p.title)}</a>${available(p)?(p.historical?' <span class="badge">历史快照</span>':''):' <span class="badge warning">来源不可用</span>'}<div class="doc-row-meta">${esc(sectionName(p.section))}${p.pathSegments?.length?' · '+esc(p.pathSegments.join(' / ')):''}</div></div><a class="doc-row-arrow" href="${routeDoc(p.id)}" aria-label="打开 ${esc(p.title)}">↗</a></div>`;}

  function renderHome(){
    setNav('home');title();
    const total=state.pages.filter(available).length,read=state.pages.filter(p=>state.read[p.id]&&available(p)).length;
    const recent=state.recent.map(id=>state.byId.get(id)).filter(available).slice(0,3),first=state.pages.find(p=>available(p)&&!p.historical)||state.pages.find(available);
    const resume=recent[0],start=resume?routeDoc(resume.id):first?routeDoc(first.id):'#/docs';
    main.innerHTML=`<div class="home"><section class="home-hero"><div class="hero-copy"><h1>用中文，读懂 Developers。</h1><p class="home-intro">从入门指南到 API 参考，支持全文搜索、术语查阅和阅读进度。</p></div><div class="hero-mark" aria-hidden="true"><span>↗</span></div></section><div class="home-stats"><span><strong>${nfmt(total)}</strong>篇中文文档</span><span><strong>${nfmt(state.meta?.counts?.terms||0)}</strong>个词汇解释</span><span><strong>${nfmt(read)}</strong>篇已读</span><span>官网快照 ${esc(state.meta?.snapshotDate||'')}</span></div><section class="home-cards" aria-label="开始学习"><a class="home-card primary" href="${start}"><div class="card-icon" aria-hidden="true">↗</div><span class="card-arrow" aria-hidden="true">↗</span><h2>${resume?'继续上次阅读':'开始阅读'}</h2><p>${resume?esc(resume.title):'打开入门文档，从基础概念逐步开始构建。'}</p></a><a class="home-card" href="#/glossary"><div class="card-icon" aria-hidden="true">Aa</div><span class="card-arrow" aria-hidden="true">↗</span><h2>词汇表</h2><p>查阅中英术语与关联文档。</p></a><a class="home-card" href="#/progress"><div class="card-icon" aria-hidden="true">◷</div><span class="card-arrow" aria-hidden="true">↗</span><h2>我的阅读记录</h2><p>查看已读文档，导入或导出阅读进度。</p></a></section>${recent.length?`<div class="home-recent" aria-label="最近阅读"><span>最近阅读</span>${recent.map(p=>`<a href="${routeDoc(p.id)}" title="${esc(p.title)}">${esc(p.title)}</a>`).join('')}</div>`:''}<footer class="home-bottom"><p class="snapshot">非官方中文译本 · 产品名与代码保留原文 · 内容为资料快照</p><p><a href="#/docs">浏览完整目录 →</a><span aria-hidden="true">　·　</span><a href="#/help">使用与来源说明</a></p></footer></div>`;
  }


  // The original sidebar is moved, never cloned: event handlers and IDs stay unique.
  const browsePanels=new Set();let activeBrowsePanel=null,browsePanelId=0;
  function disposeBrowsePanels(){for(const panel of [...browsePanels])panel.destroy();}
  function closeBrowsePanel(){activeBrowsePanel?.close(null);}
  function mountBrowsePanel(options){
    const aside=options.aside;if(!aside)return null;
    const placeholder=document.createComment('directory original position');aside.before(placeholder);
    const id='browse-panel-'+(++browsePanelId),bar=document.createElement('div');bar.className='mobile-browse-bar';
    bar.innerHTML=`<button type="button" class="mobile-browse-open" aria-haspopup="dialog" aria-expanded="false" aria-controls="${id}"><span aria-hidden="true">☰</span> ${esc(options.button)}</button><span class="mobile-browse-summary"></span>`;
    if(options.host)options.host.append(bar);else if(options.before)options.before.before(bar);else options.heading.after(bar);
    const trigger=$('button',bar),summary=$('.mobile-browse-summary',bar),panel=document.createElement('dialog');panel.id=id;panel.className='browse-panel';
    panel.setAttribute('aria-labelledby',id+'-title');panel.setAttribute('aria-describedby',id+'-description');
    panel.innerHTML=`<div class="browse-panel-head"><div><h2 id="${id}-title">${esc(options.title)}</h2><p id="${id}-description">${esc(options.description||'点击目录即可跳转，关闭后保留当前页面。')}</p></div><button class="icon-button" type="button" aria-label="关闭${esc(options.title)}">×</button></div><div class="browse-panel-body"></div><div class="browse-panel-actions"><p class="browse-panel-result" role="status" aria-live="polite"></p>${options.reset?'<button class="browse-panel-reset" type="button">清除筛选</button>':''}<button class="browse-panel-apply" type="button">返回内容</button></div>`;
    document.body.append(panel);
    const panelBody=$('.browse-panel-body',panel),closeButton=$('.browse-panel-head button',panel),result=$('.browse-panel-result',panel),apply=$('.browse-panel-apply',panel),reset=$('.browse-panel-reset',panel),media=window.matchMedia('(max-width: 850px)');
    let expanded=false,disposed=false;
    const refresh=()=>{if(disposed)return;const text=String(options.summary?.()||'');summary.textContent=text;summary.title=text;result.textContent=text;apply.textContent=options.returnLabel||'返回内容';};
    const restore=()=>{aside.classList.remove('browse-inline-panel');if(placeholder.isConnected)placeholder.after(aside);if(activeBrowsePanel===controller){activeBrowsePanel=null;document.body.classList.remove('browse-panel-open');}trigger.setAttribute('aria-expanded','false');};
    const close=(focus='trigger',sync=true)=>{
      if(!expanded)return;if(sync)options.flush?.();expanded=false;restore();if(panel.open)panel.close();
      if(focus==='results'&&options.target?.isConnected){options.target.tabIndex=-1;options.target.focus({preventScroll:true});options.target.scrollIntoView({block:'start'});}
      else if(focus==='desktop'&&options.target?.isConnected){options.target.tabIndex=-1;options.target.focus({preventScroll:true});}
      else if(focus==='trigger'&&trigger.isConnected&&media.matches)trigger.focus({preventScroll:true});
    };
    const open=()=>{
      if(disposed||!media.matches)return;if(expanded){close();return;}
      if(activeBrowsePanel&&activeBrowsePanel!==controller)activeBrowsePanel.close(null);
      $('#search-dialog')?.close?.();$('#settings-dialog')?.close?.();options.flush?.();refresh();expanded=true;activeBrowsePanel=controller;trigger.setAttribute('aria-expanded','true');
      if(typeof panel.showModal==='function'){panelBody.append(aside);try{panel.showModal();document.body.classList.add('browse-panel-open');closeButton.focus({preventScroll:true});return;}catch{}}
      aside.classList.add('browse-inline-panel');bar.after(aside);
    };
    const breakpoint=()=>{if(!media.matches)close('desktop');else if(aside.contains(document.activeElement))trigger.focus({preventScroll:true});};
    trigger.addEventListener('click',open);closeButton.addEventListener('click',()=>close());apply.addEventListener('click',()=>close('results'));
    reset?.addEventListener('click',()=>{options.reset();options.flush?.();refresh();reset.focus({preventScroll:true});});
    panel.addEventListener('cancel',e=>{e.preventDefault();close();});
    // close events are queued: an old close must not close a freshly reopened modal.
    panel.addEventListener('close',()=>{if(!panel.open)close();});
    panel.addEventListener('click',e=>{if(e.target!==panel)return;const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();});
    if(media.addEventListener)media.addEventListener('change',breakpoint);else media.addListener(breakpoint);
    const controller={refresh,close,open,get expanded(){return expanded;},destroy(){if(disposed)return;close(null,false);disposed=true;restore();if(media.removeEventListener)media.removeEventListener('change',breakpoint);else media.removeListener(breakpoint);panel.remove();bar.remove();placeholder.remove();browsePanels.delete(controller);}};
    browsePanels.add(controller);refresh();return controller;
  }

  function treeHTML(nodes,query,selected){
    return nodes.map(node=>{const pages=nodeDescendantPages(node);const matches=!query||pages.some(p=>(p.title+' '+p.summary+' '+p.pathSegments.join(' ')).toLocaleLowerCase().includes(query));if(!matches)return '';const has=node.children.length;return `<details class="tree-node" data-tree-id="${esc(node.id)}" ${query||selected===node.id||selected.startsWith(node.id+'/')?'open':''}><summary><a href="${routeNode({section:node.section,node:node.id})}" class="tree-label ${selected===node.id?'selected':''}">${esc(node.label)} <span>${nfmt(pages.length)}</span></a></summary>${has?`<div class="tree-children">${treeHTML(node.children,query,selected)}</div>`:''}${!has?`<div class="tree-leaf-hint">${pages.slice(0,12).map(p=>`<a href="${routeDoc(p.id)}" class="tree-page">${esc(p.title)}</a>`).join('')}${pages.length>12?`<a href="${routeNode({section:node.section,node:node.id})}" class="tree-page more">查看该目录全部 ${nfmt(pages.length)} 页 →</a>`:''}</div>`:''}</details>`;}).join('');
  }
  function selectedPages(q){const section=q.section||'';const node=q.node&&state.treeById.get(q.node);let pages=node?nodeDescendantPages(node):state.pages.filter(p=>!section||p.section===section);if(q.filter){const f=q.filter.toLocaleLowerCase();pages=pages.filter(p=>(p.title+' '+p.summary+' '+p.pathSegments.join(' ')).toLocaleLowerCase().includes(f));}return pages;}
  function renderDocs(params=new URLSearchParams()){
    setNav('docs');title('开发文档');state.currentQuery={section:params.get('section')||'',node:params.get('node')||'',filter:params.get('filter')||''};state.listLimit=80;
    const q=state.currentQuery,pages=selectedPages(q),node=q.node?state.treeById.get(q.node):null;
    const availableCount=pages.filter(available).length,readCount=pages.filter(p=>state.read[p.id]&&available(p)).length;
    const activeTitle=node?.label||(q.section?sectionName(q.section):'文档');
    main.innerHTML=`<section class="page-container docs-v4"><div class="docs-layout docs-v4-layout"><aside class="tree-panel docs-sidebar" id="tree-panel"><div class="tree-panel-top"><div><span class="tree-kicker">DEVELOPERS</span><strong>目录导航</strong></div></div><div class="tree-tools"><button type="button" class="text-button" id="tree-expand">展开全部</button><button type="button" class="text-button" id="tree-collapse">折叠全部</button></div><nav class="tree-nav" aria-label="按路径浏览">${treeHTML(state.tree,(q.filter||'').toLocaleLowerCase(),q.node)}</nav><div class="sidebar-help"><p>按 <kbd>Ctrl K</kbd> 搜索文档</p><a href="#/glossary">查看词汇表 →</a></div></aside><section class="docs-results"><div class="docs-heading"><div><div class="eyebrow">开发文档</div><h1>${esc(activeTitle)}</h1><p>按主题、路径和阅读状态浏览，找到现在想了解的内容。</p></div><span class="docs-heading-total">${nfmt(state.pages.filter(available).length)} 篇已保存正文</span></div><div class="docs-filter-bar"><input id="tree-filter" class="filter-input" type="search" placeholder="搜索目录与标题" aria-label="搜索目录与标题"><div class="docs-filter"><select id="docs-status" aria-label="阅读状态"><option value="all">全部页面</option><option value="unread">未读</option><option value="read">已读</option><option value="unavailable">来源不可用</option></select></div><button type="button" class="button secondary small" id="docs-reset">清除筛选</button></div><div class="docs-context"><div><span class="badge">${nfmt(pages.length)} 个页面</span> <span class="muted">${node?esc(sectionName(node.section)+' / '+node.label):q.section?esc(sectionName(q.section)):'全部 Developers'}</span> <span class="muted" data-scope-progress>${nfmt(readCount)} / ${nfmt(availableCount)} 篇已读</span></div></div><div id="docs-list"></div><div id="docs-sentinel" class="docs-sentinel" role="status" aria-live="polite"><span class="docs-list-status"></span></div></section></div></section>`;
    const input=$('#tree-filter');input.value=q.filter;let composing=false;const filterTree=()=>{if(composing)return;q.filter=input.value.trim();state.listLimit=80;$('.tree-nav').innerHTML=treeHTML(state.tree,q.filter.toLocaleLowerCase(),q.node);renderDocList($('#docs-status').value);history.replaceState(null,'',routeNode(q));for(const panel of browsePanels)panel.refresh();};input.addEventListener('compositionstart',()=>{composing=true;});input.addEventListener('compositionend',()=>{composing=false;filterTree();});input.addEventListener('input',filterTree);$('#docs-status').addEventListener('change',e=>{renderDocList(e.target.value);for(const panel of browsePanels)panel.refresh();});$('#docs-reset').onclick=()=>{input.value='';$('#docs-status').value='all';filterTree();input.focus();};$('#tree-expand').addEventListener('click',()=>$$('.tree-node').forEach(d=>d.open=true));$('#tree-collapse').addEventListener('click',()=>$$('.tree-node').forEach(d=>d.open=false));renderDocList('all');mountBrowsePanel({aside:$('#tree-panel'),heading:$('.docs-heading'),target:$('.docs-context'),title:'文档目录',button:'文档目录',returnLabel:'查看文档',summary:()=>node?.label||(q.section?sectionName(q.section):'全部 Developers'),reset:()=>{input.value='';$('#docs-status').value='all';filterTree();}});
  }
  function renderDocList(mode='all',options={}){
    releaseDocList();
    if(!options.preserveLimit)state.listLimit=DOC_BATCH_SIZE;
    const q=state.currentQuery||{};
    const scopePages=selectedPages(q);
    const scopeProgress=$('[data-scope-progress]');if(scopeProgress){const scopeAvailable=scopePages.filter(available);scopeProgress.textContent=`${nfmt(scopeAvailable.filter(p=>state.read[p.id]).length)} / ${nfmt(scopeAvailable.length)} 篇已读`;}
    let pages=scopePages;
    if(mode==='read')pages=pages.filter(p=>state.read[p.id]&&available(p));
    if(mode==='unread')pages=pages.filter(p=>!state.read[p.id]&&available(p));
    if(mode==='unavailable')pages=pages.filter(p=>!available(p));
    const box=$('#docs-list'),sentinel=$('#docs-sentinel');
    if(!box||!sentinel)return;
    const contextCount=$('.docs-context .badge');if(contextCount)contextCount.textContent=`${nfmt(pages.length)} 个页面`;
    const scopeAvailable=scopePages.filter(available).length,scopeRead=scopePages.filter(p=>state.read[p.id]&&available(p)).length;
    const overviewTotal=$('.overview-progress > strong'),overviewRead=$('.overview-progress > span:not(.overview-kicker)'),overviewBar=$('.overview-progress .progress-bar > span');
    if(overviewTotal)overviewTotal.textContent=nfmt(scopeAvailable);if(overviewRead)overviewRead.textContent=`可读页面 · ${nfmt(scopeRead)} 已读`;if(overviewBar)overviewBar.style.width=`${scopeAvailable?Math.round(scopeRead/scopeAvailable*100):0}%`;
    const focused=options.preserveFocus?document.activeElement?.closest('[data-read-id]'):null;
    const focusedId=focused?.dataset.readId;
    const focusedIndex=focused?$$('[data-read-id]',box).indexOf(focused):-1;
    box.innerHTML=pages.length?'<div class="doc-list"></div>':empty('该目录下没有符合筛选条件的页面。');
    const list=$('.doc-list',box),status=$('.docs-list-status',sentinel);
    const generation=docListGeneration,routeToken=state.route;
    let rendered=0;
    const valid=()=>generation===docListGeneration&&routeToken===state.route&&sentinel.isConnected;
    const updateStatus=()=>{
      const done=rendered>=pages.length;
      sentinel.dataset.complete=String(done);
      sentinel.hidden=pages.length===0;
      if(status)status.textContent=done?`已显示全部 ${nfmt(pages.length)} 个页面`:`已显示 ${nfmt(rendered)} / ${nfmt(pages.length)} 个页面`;
      if(done){docListObserver?.disconnect();if(docListScroll){window.removeEventListener('scroll',docListScroll);window.removeEventListener('resize',docListScroll);docListScroll=null;}}
    };
    const append=limit=>{
      if(!valid())return;
      const next=Math.min(limit,pages.length);
      if(next>rendered){list.insertAdjacentHTML('beforeend',pages.slice(rendered,next).map(docRow).join(''));rendered=next;state.listLimit=rendered;}
      updateStatus();
    };
    append(Math.max(DOC_BATCH_SIZE,state.listLimit));
    if(focusedId){
      const same=$(`[data-read-id="${CSS.escape(focusedId)}"]`,box);
      const buttons=$$('[data-read-id]',box);
      (same||buttons[Math.min(Math.max(0,focusedIndex),buttons.length-1)]||$('#docs-status'))?.focus({preventScroll:true});
    }
    const nearEnd=()=>sentinel.getBoundingClientRect().top<=window.innerHeight+800;
    const schedule=()=>{
      if(docListFrame||!valid()||rendered>=pages.length)return;
      docListFrame=requestAnimationFrame(()=>{
        docListFrame=0;
        if(!valid()||!nearEnd())return;
        append(rendered+DOC_BATCH_SIZE);
        if(rendered<pages.length&&nearEnd())schedule();
      });
    };
    if(rendered<pages.length){
      if('IntersectionObserver' in window){docListObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))schedule();},{rootMargin:'800px 0px'});docListObserver.observe(sentinel);}
      else{docListScroll=schedule;window.addEventListener('scroll',docListScroll,{passive:true});window.addEventListener('resize',docListScroll,{passive:true});}
      schedule();
    }
  }

  function validateArticleTermCorrections(corrections,byId,termById){
    const invalid=message=>{throw new Error('本文词汇纠正配置无效：'+message);};
    if(!corrections||corrections.schemaVersion!==1||!corrections.exclusions||typeof corrections.exclusions!=='object'||Array.isArray(corrections.exclusions))invalid('数据格式不受支持。');
    const excluded=new Map();let pairs=0;
    for(const [docId,termIds] of Object.entries(corrections.exclusions)){
      if(!byId.has(docId))invalid('页面不存在（'+docId+'）。');
      if(!Array.isArray(termIds)||!termIds.length)invalid('页面纠正项应为非空词汇列表（'+docId+'）。');
      const seen=new Set();
      for(const termId of termIds){
        if(typeof termId!=='string'||!termById.has(termId))invalid('词条不存在（'+String(termId)+'）。');
        if(seen.has(termId))invalid('重复的词汇纠正项（'+docId+' / '+termId+'）。');
        seen.add(termId);pairs++;
      }
      excluded.set(docId,seen);
    }
    if(corrections.reviewedExcludedPairs!==pairs)invalid('纠正对数与声明不一致。');
    if(corrections.affectedPages!==excluded.size)invalid('页面数与声明不一致。');
    return excluded;
  }
  function articleTermAllowed(docId,termId){return !state.termExclusions.get(String(docId))?.has(String(termId));}
  async function ensureGlossary(){
    if(state.glossary)return state.glossary;
    if(!state.glossaryPromise)state.glossaryPromise=Promise.all([getJSON('data/glossary.json'),getJSON('data/glossary-taxonomy.json'),getJSON('data/article-term-corrections.json')]).then(([g,taxonomy,corrections])=>{
      const terms=g.terms||[];
      state.termById=new Map(terms.map(t=>[String(t.term_id),t]));
      state.termExclusions=validateArticleTermCorrections(corrections,state.byId,state.termById);
      state.termCategories=new Map(Object.entries(taxonomy.termCategories||{}).map(([id,category])=>[String(id),String(typeof category==='string'?category:category.primary||'other')]));
      const categories=(taxonomy.categories||[]).map((c,i)=>({id:String(c.id),title:String(c.title||c.label||c.id),description:String(c.description||''),order:Number(c.order??i)})).sort((a,b)=>a.order-b.order);
      const known=new Set(categories.map(c=>c.id));
      if(terms.some(t=>!known.has(state.termCategories.get(String(t.term_id))))){categories.push({id:'other',title:'其他学习概念',description:'尚未归入专属模块的学习词汇',order:categories.length});for(const t of terms)if(!known.has(state.termCategories.get(String(t.term_id))))state.termCategories.set(String(t.term_id),'other');}
      state.taxonomy={...taxonomy,categories};
      state.termsByDoc=new Map();
      for(const [termId,links] of Object.entries(g.backlinks||{})){
        if(!state.termById.has(String(termId)))continue;
        for(const link of links){const docId=String(typeof link==='string'?link:link.id);if(!articleTermAllowed(docId,termId))continue;if(!state.termsByDoc.has(docId))state.termsByDoc.set(docId,new Set());state.termsByDoc.get(docId).add(String(termId));}
      }
      state.glossary=g;return g;
    }).catch(e=>{state.glossaryPromise=null;throw e;});
    return state.glossaryPromise;
  }
  function routeGlossary(category='',filter=''){
    const params=new URLSearchParams();if(category)params.set('category',category);if(filter)params.set('filter',filter);
    return '#/glossary'+(params.toString()?'?'+params:'');
  }
  function watchGlossaryNavigation(){
    releaseGlossaryNavigation();
    const sections=$$('.term-group'),links=$$('[data-category-link]'),rail=$('.glossary-sidebar'),head=$('.glossary-sidebar-head'),disclosure=$('.glossary-category-disclosure');
    let current='';
    const update=()=>{
      glossaryNavigationFrame=0;if(!rail?.isConnected)return;
      if(matchMedia('(min-width: 851px)').matches&&disclosure)disclosure.open=true;
      if(!sections.length){links.forEach(a=>{a.classList.remove('active');a.removeAttribute('aria-current');});return;}
      const rootPadding=Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
      const line=Number.isFinite(rootPadding)?Math.max(0,rootPadding):24;
      let active=sections[0];for(const section of sections){if(section.getBoundingClientRect().top<=line+1)active=section;else break;}
      const id=active.id.replace(/^terms-/,'');if(id===current)return;current=id;
      let selected;
      links.forEach(a=>{const yes=a.dataset.categoryLink===id;a.classList.toggle('active',yes);if(yes){a.setAttribute('aria-current','location');selected=a;}else a.removeAttribute('aria-current');});
      if(selected&&getComputedStyle(rail).position==='sticky'){
        const box=rail.getBoundingClientRect(),item=selected.getBoundingClientRect(),top=head?.getBoundingClientRect().bottom||box.top;
        if(item.top<top+8)rail.scrollTop-=top+8-item.top;
        else if(item.bottom>box.bottom-8)rail.scrollTop+=item.bottom-box.bottom+8;
      }
    };
    glossaryNavigationHandler=()=>{if(!glossaryNavigationFrame)glossaryNavigationFrame=requestAnimationFrame(update);};
    window.addEventListener('scroll',glossaryNavigationHandler,{passive:true});window.addEventListener('resize',glossaryNavigationHandler,{passive:true});glossaryNavigationHandler();
  }
  function termInline(text){
    const value=String(text??''),tokens=/`([^`\n]+)`|\*\*([^*\n]+)\*\*/g;
    let html='',at=0,match;
    while((match=tokens.exec(value))){
      html+=esc(value.slice(at,match.index));
      if(match[1]!==undefined)html+='<code>'+esc(match[1])+'</code>';
      else html+='<strong>'+match[2].split(/(`[^`\n]+`)/g).map(part=>part.startsWith('`')&&part.endsWith('`')?'<code>'+esc(part.slice(1,-1))+'</code>':esc(part)).join('')+'</strong>';
      at=tokens.lastIndex;
    }
    return html+esc(value.slice(at));
  }
  function termExplanation(text){
    const blocks=[],paragraph=[];let list=null;
    const flushParagraph=()=>{if(paragraph.length){blocks.push('<p>'+paragraph.map(termInline).join('<br>')+'</p>');paragraph.length=0;}};
    const flushList=()=>{if(list){blocks.push('<'+list.tag+'>'+list.items.map(item=>'<li>'+item.map(termInline).join('<br>')+'</li>').join('')+'</'+list.tag+'>');list=null;}};
    for(const line of String(text??'').replace(/\r\n?/g,'\n').split('\n')){
      if(!line.trim()){flushParagraph();flushList();continue;}
      const heading=line.match(/^\s{0,3}#{1,6}\s+(.+)$/),item=line.match(/^\s*(?:([-*+])|\d+[.)])\s+(.+)$/);
      if(heading){flushParagraph();flushList();blocks.push('<p class="term-explanation-heading">'+termInline(heading[1])+'</p>');}
      else if(item){flushParagraph();const tag=item[1]?'ul':'ol';if(list&&list.tag!==tag)flushList();if(!list)list={tag,items:[]};list.items.push([item[2]]);}
      else if(list&&/^\s{2,}\S/.test(line))list.items[list.items.length-1].push(line.trimStart());
      else{flushList();paragraph.push(line);}
    }
    flushParagraph();flushList();
    return '<div class="term-explanation">'+blocks.join('')+'</div>';
  }

  function termCategory(t){return state.termCategories.get(String(t.term_id))||'other';}
  function termCategoryTitle(t){const id=termCategory(t);return state.taxonomy?.categories.find(c=>c.id===id)?.title||'其他学习概念';}
  async function renderGlossary(token,params=new URLSearchParams()){
    setNav('glossary');title('关键词汇');
    const g=await ensureGlossary();if(token!==state.route)return;
    const terms=g.terms||[],categories=state.taxonomy.categories;
    const outline=categories.map(category=>`<a href="${routeGlossary(category.id)}" data-category-link="${esc(category.id)}"><span>${esc(category.title)}</span><b data-category-count="${esc(category.id)}">${nfmt(terms.filter(t=>termCategory(t)===category.id).length)}</b></a>`).join('');
    main.innerHTML=`<section class="page-container glossary-v4"><div class="glossary-layout"><aside class="glossary-sidebar"><div class="glossary-sidebar-head"><div class="glossary-sidebar-title">词汇分类</div><p class="glossary-scroll-hint">按功能与模块浏览 · 分类可独立滚动</p></div><details class="glossary-category-disclosure" open><summary>浏览词汇分类</summary><nav class="glossary-outline" aria-label="词汇功能分类">${outline}</nav></details></aside><section class="glossary-results"><div class="page-title-row glossary-heading"><div><div class="eyebrow">中英词汇对照</div><h1>词汇表</h1><p>按用途与模块查找关键概念，也可以搜索中文解释与英文术语。</p></div><span class="glossary-total">完整收录 ${nfmt(terms.length)} 个词条</span></div><div class="glossary-filter-bar"><input class="filter-input" id="term-filter" type="search" placeholder="搜索词条、中文解释或模块…" aria-label="搜索词条、中文解释或模块"></div><div class="glossary-toolbar"><span class="filter-count" id="term-count"></span><span class="muted">连续显示 · 按列从上到下阅读</span></div><div id="term-results"></div></section></div></section>`;
    $('#term-filter').value=params.get('filter')||'';
    let composing=false;const filter=()=>{if(!composing){renderTermList();history.replaceState(null,'',routeGlossary('', $('#term-filter').value.trim()));}};
    $('#term-filter').addEventListener('compositionstart',()=>{composing=true;});$('#term-filter').addEventListener('compositionend',()=>{composing=false;filter();});$('#term-filter').addEventListener('input',filter);
    const categoryPanel=mountBrowsePanel({aside:$('.glossary-sidebar'),heading:$('.glossary-heading'),target:$('#term-count'),title:'词汇分类',button:'词汇分类',returnLabel:'查看词汇',description:'选择分类即可跳转到对应词汇，搜索内容保持不变。',summary:()=>$('#term-count')?.textContent||''});
    $$('[data-category-link]').forEach(a=>a.addEventListener('click',e=>{
      e.preventDefault();const target=document.getElementById('terms-'+a.dataset.categoryLink);
      if(target){categoryPanel?.close(null);history.replaceState(null,'',routeGlossary(a.dataset.categoryLink,$('#term-filter').value.trim()));target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});}
    }));
    renderTermList();
    const category=params.get('category');if(category){const target=document.getElementById('terms-'+category);if(target)target.scrollIntoView({behavior:'instant',block:'start'});}
  }
  function renderTermList(){
    const q=($('#term-filter')?.value||'').trim().toLocaleLowerCase();
    const all=state.glossary.terms||[],categories=state.taxonomy.categories;
    const terms=all.filter(t=>!q||[t.term_en,t.title_zh,...(t.aliases_en||[]),t.plain_explanation_zh,termCategoryTitle(t)].join(' ').toLocaleLowerCase().includes(q));
    const grouped=new Map(categories.map(c=>[c.id,[]]));
    for(const t of terms){const id=termCategory(t);if(!grouped.has(id))grouped.set(id,[]);grouped.get(id).push(t);}
    $('#term-count').textContent=`${nfmt(terms.length)} 个词条${q?' · 已筛选':''}`;
    $$('[data-category-count]').forEach(x=>{const count=grouped.get(x.dataset.categoryCount)?.length||0;x.textContent=nfmt(count);x.closest('a').classList.toggle('empty-category',count===0);x.closest('a').setAttribute('aria-disabled',String(count===0));});
    const html=categories.filter(c=>grouped.get(c.id)?.length).map(category=>{const list=grouped.get(category.id);return `<section class="term-group" id="terms-${esc(category.id)}"><div class="term-group-heading"><div><h2>${esc(category.title)}</h2>${category.description?`<p>${esc(category.description)}</p>`:''}</div><span class="term-group-count">${nfmt(list.length)} 个词条</span></div><div class="glossary-masonry">${list.map(t=>`<a class="term-card" href="#/term/${encodeURIComponent(t.term_id)}"><div class="term-en">${esc(t.term_en)} ${t.lifecycle==='deprecated'?'<span class="badge warning">已弃用</span>':''}</div><h3 class="term-zh">${esc(t.title_zh||t.term_en)}</h3>${termExplanation(t.plain_explanation_zh||'')}</a>`).join('')}</div></section>`;}).join('');
    $('#term-results').innerHTML=html||empty('没有找到相关词条。');
    watchGlossaryNavigation();for(const panel of browsePanels)panel.refresh();
  }
  function mountPagedDocList(host,pages,{batch=80,initial=batch,onAppend}={}){
    if(!host)return;
    host.innerHTML='<div class="doc-list"></div><div class="list-append-control"><p class="muted list-append-status" role="status"></p><button type="button" class="button secondary small list-append-more"></button></div>';
    const list=$('.doc-list',host),status=$('.list-append-status',host),more=$('.list-append-more',host);let rendered=0;
    const append=limit=>{
      const previous=rendered,next=Math.min(limit,pages.length),hadFocus=document.activeElement===more;
      list.insertAdjacentHTML('beforeend',pages.slice(previous,next).map(docRow).join(''));rendered=next;
      status.textContent=`已显示 ${nfmt(rendered)} / ${nfmt(pages.length)} 篇文档`;
      more.hidden=rendered>=pages.length;
      more.textContent=`继续显示 ${nfmt(Math.min(batch,pages.length-rendered))} 篇（剩余 ${nfmt(pages.length-rendered)} 篇）`;
      onAppend?.(rendered);
      if(hadFocus&&more.hidden){const row=$$('.doc-row',list)[previous];($('a',row)||list).focus({preventScroll:true});}
    };
    more.onclick=()=>append(rendered+batch);append(Math.max(batch,initial));
  }
  function curatedTermSources(term){
    if(term.term_source_kind!=='curated_official_docs'||!Array.isArray(term.source_evidence))return '';
    const sources=new Set();
    for(const entry of term.source_evidence){
      try{
        const url=new URL(entry.official_doc_href);
        if(url.protocol==='https:'&&url.hostname==='developers.openai.com'&&!url.username&&!url.password)sources.add(url.href);
      }catch{}
    }
    if(!sources.size)return '';
    const links=Array.from(sources,(url,index)=>`<li><a href="${safeURL(url)}" target="_blank" rel="noopener noreferrer">官方来源 ${index+1} ↗</a></li>`).join('');
    return `<details class="term-source-links"><summary>查看术语来源</summary><ul>${links}</ul></details>`;
  }
  async function renderTerm(id,token){setNav('glossary');const g=await ensureGlossary();if(token!==state.route) return;const t=state.termById.get(String(id));if(!t)throw new Error('词汇条目不存在');title(t.title_zh||t.term_en);const links=(g.backlinks?.[id]||[]).map(x=>state.byId.get(String(typeof x==='string'?x:x.id))).filter(p=>p&&articleTermAllowed(p.id,id));main.innerHTML=`<section class="page-container term-detail"><a class="back-link" href="#/glossary">← 返回词汇表</a><div class="eyebrow">${esc(termCategoryTitle(t))} · ${t.review_status==='reviewed'||t.review_status==='final'?'已复核词条':'待复核词条（初稿）'}</div><h1>${esc(t.title_zh||t.term_en)}</h1><p class="term-en-title">${esc(t.term_en)}</p><div class="pronunciation">${t.pronunciation?.ipa?`<span>${esc(t.pronunciation.ipa)}</span>`:''}<button type="button" class="button secondary small" id="speak-term">▷ 英文发音</button><span>使用本机系统语音</span></div><div class="definition-box"><h2 style="margin-top:0">这个词是什么意思</h2>${termExplanation(t.plain_explanation_zh||'此词条尚未提供中文释义。')}${t.official_definition_en?`<details><summary>查看官方英文定义</summary><p class="english-definition">${esc(t.official_definition_en)}</p></details>`:''}${curatedTermSources(t)}</div>${t.usage_example_zh?`<h2>如何使用</h2>${termExplanation(t.usage_example_zh)}`:''}<h2>在这些文档中学习</h2><p class="muted" style="font-size:11px">文章关联根据官方来源及既有关键词索引整理。</p>${links.length?'<div id="term-document-list"></div>':'<p class="muted">当前 Developers 范围未记录相关文章。</p>'}</section>`;mountPagedDocList($('#term-document-list'),links,{batch:30});$('#speak-term').addEventListener('click',()=>speak(t));}
  async function speak(t){if(!('speechSynthesis' in window)){toast('此浏览器不支持系统语音。');return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.term_en);u.lang='en-US';u.rate=.85;speechSynthesis.speak(u);}

  function renderProgress({preserveFocus=false}={}){
    const focused=preserveFocus?document.activeElement?.closest('[data-read-id]'):null,focusedId=focused?.dataset.readId,focusedIndex=focused?$$('[data-read-id]',$('#progress-read-list')).indexOf(focused):-1;
setNav('progress');title('阅读进度');const total=state.pages.filter(available).length,read=state.pages.filter(p=>state.read[p.id]&&available(p)).length,recent=state.recent.map(id=>state.byId.get(id)).filter(Boolean);const percent=total?read/total*100:0;main.innerHTML=`<section class="page-container"><div class="page-title-row"><div><div class="eyebrow">阅读进度</div><h1>每一步，都算数。</h1><p>记录保存在当前浏览器，可导入 V1–V8.2 进度；同一浏览器、同一地址与端口才可自动迁移。搬移文件夹、切换浏览器或端口不会自动带走记录。</p></div></div><div class="progress-summary"><div class="summary-box"><strong>${nfmt(read)}</strong><span>已读页面</span></div><div class="summary-box"><strong>${nfmt(Math.max(0,total-read))}</strong><span>未读页面</span></div><div class="summary-box"><strong>${percent.toFixed(1)}%</strong><span>阅读完成度</span><div class="progress-bar"><span style="width:${percent}%"></span></div></div></div><div class="progress-actions"><button class="button secondary small" id="export-progress" type="button">↓ 导出 V8.2 进度</button><button class="button secondary small" id="import-progress" type="button">↑ 导入 V1–V8.2 进度</button><a class="button secondary small" href="#/docs">继续阅读 ↗</a></div>${state.progressBlocked?'<div class="notice warning" role="alert"><p>浏览器原阅读记录已损坏，自动保存已暂停，原文仍保留。当前页面里的新操作只暂存，刷新前请先导出当前进度；可下载损坏原文后导入备份恢复。</p><button type="button" class="button secondary small" id="download-damaged-progress">下载损坏记录原文</button> <button type="button" class="button secondary small" id="resume-progress-save">用当前进度恢复保存</button></div>':''}${state.storageOK||state.progressBlocked?'':'<p class="notice warning" role="alert">阅读记录未能保存到浏览器。请立即导出进度文件；刷新或关闭页面后，尚未保存的记录可能丢失。</p>'}${state.migrated?`<p class="notice">${state.storageOK?'已从同源 V1/V2/V3/V4/V5/V6 浏览器记录迁移已读状态。请导出一份 V8.2 文件，以便在另一台设备恢复。':'已在当前页面迁移旧版阅读记录，但未能保存；请立即导出进度文件。'}</p>`:''}<h2 style="font-size:17px;margin-top:30px">最近阅读</h2>${recent.length?`<div class="recent-grid">${recent.slice(0,8).map(p=>`<a class="recent-card" href="${routeDoc(p.id)}"><span class="recent-label">${state.read[p.id]?'已读':'最近打开'}</span><strong>${esc(p.title)}</strong><span>${esc(sectionName(p.section))} ↗</span></a>`).join('')}</div>`:empty('还没有最近阅读记录。')}<h2 style="font-size:17px;margin-top:35px">已读文档</h2>${read?'<div id="progress-read-list"></div>':empty('还没有已读记录。')}</section>`;mountPagedDocList($('#progress-read-list'),state.pages.filter(p=>state.read[p.id]&&available(p)),{batch:80,initial:state.progressLimit,onAppend:n=>state.progressLimit=n});
    if(focusedId){const host=$('#progress-read-list'),buttons=host?$$('[data-read-id]',host):[];($(`[data-read-id="${CSS.escape(focusedId)}"]`,host||main)||buttons[Math.min(Math.max(0,focusedIndex),buttons.length-1)]||$('#export-progress'))?.focus({preventScroll:true});}
    $('#download-damaged-progress')?.addEventListener('click',()=>downloadProgressText(state.damagedProgress,'Developers-损坏记录原文.txt','text/plain'));
    $('#resume-progress-save')?.addEventListener('click',()=>{if(!confirm('这会用当前页面的进度覆盖损坏记录。建议先下载损坏原文和导出当前进度。确认恢复保存？'))return;state.progressBlocked=false;const saved=persistProgress(false);if(saved)state.damagedProgress=null;else state.progressBlocked=true;renderProgress();toast(saved?'已用当前进度恢复保存。':'浏览器仍无法保存，损坏原文仍受保护；请立即导出当前进度。');});
    $('#export-progress').onclick=exportProgress;$('#import-progress').onclick=()=>$('#progress-file').click();}
  function downloadProgressText(text,name,type='application/json'){
    const blob=new Blob([text??''],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function exportProgress(){const blob=new Blob([JSON.stringify({schemaVersion:7,version:'V7',appVersion:'V8.2',exportedAt:new Date().toISOString(),read:state.read,recent:state.recent},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Developers-V8.2-阅读进度.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('已生成 V8.2 阅读进度文件。');}
  async function importProgress(file){
    const progressGeneration=state.progressGeneration;
    try{
      if(!file||file.size>2*1024*1024)throw new Error('文件为空或超过 2 MB');
      const text=await file.text();
      if(progressGeneration!==state.progressGeneration){toast('读取文件期间阅读记录已更新，本次导入已取消；请重新选择进度文件。');return;}
      const p=JSON.parse(text);
      if(!p||!p.read||typeof p.read!=='object'||Array.isArray(p.read))throw new Error('文件格式无效');
      if(!['V1','V2','V3','V4','V5','V6','V7','V7.1','V7.2','V7.3','V8.0','V8.1','V8.2'].includes(p.version))throw new Error('仅支持 V1–V8.2 进度文件');
      if(p.schemaVersion!==undefined&&p.schemaVersion!=={'V1':1,'V2':2,'V3':3,'V4':4,'V5':5,'V6':6,'V7':7,'V7.1':7,'V7.2':7,'V7.3':7,'V8.0':7,'V8.1':7,'V8.2':7}[p.version])throw new Error('进度文件的数据格式版本与产品版本不兼容');
      for(const [id,v] of Object.entries(p.read))if(!isId(id)||typeof v!=='boolean'||(v&&!available(state.byId.get(id))))throw new Error('文件包含未知页面或无效状态');
      for(const [id,v] of Object.entries(p.read))if(v)state.read[id]=true;
      if(Array.isArray(p.recent)){
        const recent=[],seen=new Set();
        for(const list of [p.recent,state.recent]){
          for(const id of list){if(typeof id==='string'&&isId(id)&&!seen.has(id)){seen.add(id);recent.push(id);if(recent.length===20)break;}}
          if(recent.length===20)break;
        }
        state.recent=recent;
      }
      state.progressGeneration=(state.progressGeneration||0)+1;
      const wasBlocked=state.progressBlocked,damaged=state.damagedProgress;
      state.progressBlocked=false;
      const saved=persistProgress(false);
      if(saved)state.damagedProgress=null;else if(wasBlocked){state.progressBlocked=true;state.damagedProgress=damaged;}
      refreshProgressView();
      toast(saved?'已合并并保存阅读记录。':'已在当前页面合并，但浏览器未能保存；请立即导出进度文件。');
    }catch(e){toast('导入失败：'+e.message);}finally{$('#progress-file').value='';}
  }
  function renderHelp(){setNav('help');title('使用帮助');main.innerHTML=`<section class="page-container help-content"><div class="eyebrow">使用帮助</div><h1>关于 Developers V8.2</h1><p class="muted">本版以官网 ${esc(state.meta?.snapshotDate||'')} 快照为翻译来源，并优化了桌面和手机的阅读界面。代码、参数名、模型 ID 和示例数据保留原文。目录中标为“历史快照”的页面保留旧译文与阅读记录。</p><h2>先看哪里</h2><p>首页提供最近阅读入口；文档页左侧按主题与路径展开，选择目录节点后主列表只显示该节点内容。目录和标题筛选状态保存在网址中，便于再次打开；滚动接近列表末尾时，会自动接上下一批文档。文章右侧提供本页目录与已有的关联词汇；手机上通过“文档目录”“本页目录与词汇”打开。抽屉的标题和底栏固定，目录内容独立滚动；关闭或返回不会丢失已生效的选择。</p><h2>词汇如何查找</h2><p>完整词库按功能和模块组织，例如 API 开发、工具调用与模型评估。左侧大纲可跳到对应主题，搜索也会匹配分类名称；全部词条可连续向下阅读，无需翻页。文章中的词汇关联来自既有标注与反链，可能待复核。</p><h2>搜索为什么分两步</h2><p>启动时只载入标题、目录和简介索引。输入文字不会载入较大的完整正文索引；需要查正文时，勾选“搜索正文”并明确点击按钮，系统才会载入完整索引并分批检索，处理过程中让出界面时间。</p><h2>本地版与网页版</h2><p>本地版保存在电脑中的正文、词汇和搜索资料可离线使用；官方原文、外部链接及部分图片、音视频仍需联网。网页版加载未缓存的内容需要联网，不承诺断网后仍能读取完整资料库。两种方式的阅读进度都保存在当前浏览器，不会上传到服务器。</p><h2>阅读记录与版本迁移</h2><p>V8.2 沿用 V7 的阅读记录与偏好设置，同一网站地址升级会继续使用。下载的进度文件使用 V7 协议与数据格式版本 7，appVersion 标注 V8.2；V8.0、V8.1 和 V8.2 可通过该文件互相迁移。更早的版本可能无法识别新增页面。网站与本地版、不同域名、浏览器或端口之间需要手动导出和导入，不会自动同步。首次使用会尝试迁移同源旧版有效记录；损坏记录会暂停自动覆盖，并在阅读进度页提供下载原文、导入备份与显式恢复保存入口。清理浏览器数据、隐私模式或换设备都可能丢失仅存浏览器的记录，请定期导出备份。</p><h2>来源与权限</h2><p>正文范围来自 developers.openai.com 快照；这是非官方译本，代码、参数、模型 ID 和英文示例保持原样。当前官网无法取得的来源或已退出官网目录的页面均有标识。可读旧译文会保留来源日期。上游文档、代码示例、媒体和商标归各自权利人。本站是独立制作的中文学习译本，与 OpenAI 无隶属或官方认可关系；不因网站所用的托管服务而成为官方中文文档。</p><h2>版权说明</h2><p>本页面不代表 OpenAI，也不授予任何上游内容新的许可。来源链接与逐页来源标记保留，以便核对原文。</p></section>`;}

  function sanitize(html){const t=document.createElement('template');t.innerHTML=html;$$('script,iframe,object,embed,base,meta,link,style',t.content).forEach(x=>x.remove());$$('*',t.content).forEach(el=>{for(const a of [...el.attributes]){if(/^on/i.test(a.name)||a.name==='srcdoc')el.removeAttribute(a.name);if(['href','src','action','formaction','poster','xlink:href'].includes(a.name)&&/^(?:javascript:|vbscript:|data:text\/html)/i.test(a.value.replace(/[\u0000-\u0020\u007f]/g,'')))el.removeAttribute(a.name);}if(el.tagName==='A'&&/^https?:/i.test(el.getAttribute('href')||'')){el.target='_blank';el.rel='noopener noreferrer';}});return t.content;}
  function prepareArticle(root){
    if(state.currentDoc==='6d28d1d0210a5ba7'){
      $$('pre',root).forEach(pre=>{
        if(pre.textContent.trim()!=='价格按每百万词元计。')return;
        const caption=document.createElement('p');
        caption.className='code-caption';
        caption.textContent=pre.textContent.trim();
        pre.replaceWith(caption);
      });
    }
    // These two frozen quickstart blocks are captions, not executable commands.
    if(state.currentDoc==='65eaacd1065ee9a5'){
      const captions=new Set(['在 macOS 或 Linux 系统上导出环境变量','在 PowerShell 中导出环境变量']);
      $$('pre',root).forEach(pre=>{if(captions.has(pre.textContent.trim())){const caption=document.createElement('p');caption.className='code-caption';caption.textContent=pre.textContent.trim();pre.replaceWith(caption);}});
      $$('pre',root).forEach(pre=>{if(pre.textContent.trim()==='setx OPENAI_API_KEY "your_api_key_here"'&&!pre.nextElementSibling?.classList.contains('windows-env-note')){const note=document.createElement('p');note.className='notice windows-env-note';note.textContent='译注：setx 设置的环境变量供新终端使用。执行后请重新打开 PowerShell，再运行后续 SDK 示例。';pre.after(note);}});
    }
    $$('pre',root).forEach(pre=>{if(pre.dataset.ready)return;pre.dataset.ready='1';const b=document.createElement('button');b.type='button';b.className='copy-code';b.textContent='复制代码';b.onclick=async()=>{const clone=pre.cloneNode(true);$$('.copy-code',clone).forEach(x=>x.remove());const text=$('code',clone)?.textContent??clone.textContent;try{await navigator.clipboard.writeText(text);b.textContent='已复制';setTimeout(()=>b.textContent='复制代码',1600);}catch{toast('未能复制，请手动选择代码。');}};pre.prepend(b);});$$('details',root).forEach(d=>{if(d.dataset.ready)return;d.dataset.ready='1';d.addEventListener('toggle',()=>{if(d.open)$$('[data-fragment]',d).forEach(loadFragment);});});$$('[data-fragment]',root).forEach(h=>{if(!h.closest('details')||h.closest('details').open)loadFragment(h);});}
  async function loadFragment(holder){if(holder.dataset.loaded||holder.dataset.loading)return;holder.dataset.loading='1';const path=holder.dataset.fragment;if(!/^data\/fragments\/[\w.-]+\.html$/.test(path||'')){holder.textContent='内容片段路径无效。';delete holder.dataset.loading;return;}holder.innerHTML='<span class="muted">正在载入章节…</span>';try{let text=cacheGet(state.fragments,path);if(text===undefined){const r=await fetch(path);if(!r.ok)throw new Error('读取失败');text=await r.text();cachePut(state.fragments,path,text,FRAGMENT_CACHE_LIMIT);}if(!holder.isConnected)return;holder.replaceChildren(sanitize(text));holder.dataset.loaded='1';prepareArticle(holder);}catch{if(holder.isConnected)holder.innerHTML='<p class="notice">章节载入失败。<button type="button" class="button secondary small">重试</button></p>';$('button',holder)?.addEventListener('click',()=>loadFragment(holder));}finally{delete holder.dataset.loading;}}
  function focusDestination(target){
    if(!target?.isConnected||$('dialog[open]'))return;
    target.tabIndex=-1;
    target.focus({preventScroll:true});
  }
  async function jumpAnchor(anchor,token=state.route){
    if(!anchor||token!==state.route)return;
    const article=$('#article-content');
    const findTarget=()=>article?.querySelector('#'+CSS.escape(anchor));
    let target=findTarget();
    if(!target){
      for(const holder of $$('[data-fragment]',article||main)){
        let ids=[];
        try{ids=JSON.parse(holder.dataset.fragmentIds||'[]');}catch{}
        if(!ids.includes(anchor))continue;
        for(let parent=holder.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
        while(holder.dataset.loading==='1'&&token===state.route)await new Promise(r=>setTimeout(r,25));
        if(token!==state.route)return;
        await loadFragment(holder);
        target=findTarget();
        if(target)break;
      }
    }
    if(token!==state.route||!article?.isConnected)return;
    if(!target){toast('当前页面未找到此锚点。');return;}
    for(let parent=target.parentElement;parent;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
    const heading=target.closest('h1,h2,h3,h4,h5,h6')||target;
    const visibleTarget=heading.closest('.article-heading-duplicate')?($('.document-title')||heading):heading;
    visibleTarget.scrollIntoView({block:'start'});
    return visibleTarget;
  }
  let routeLinkTarget='';
  function handleRouteLink(e){
    if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    const link=e.target?.closest?.('a[href]');
    if(!link||link.hasAttribute('download')||(link.target&&link.target!=='_self'))return;
    const href=link.getAttribute('href');
    if(!href.startsWith('#/'))return;
    const fromSearch=link.closest('#search-results');
    if(fromSearch)$('#search-dialog').close();
    if(href!==location.hash){routeLinkTarget=href;return;}
    if(fromSearch){focusDestination($('h1',main)||main);return;}
    const split=href.indexOf('?');
    if(split<0||href.slice(0,split)!==routeDoc(state.currentDoc))return;
    const anchor=new URLSearchParams(href.slice(split+1)).get('anchor');
    if(!anchor)return;
    e.preventDefault();
    closeBrowsePanel();
    const token=state.route, focused=document.activeElement;
    jumpAnchor(anchor,token).then(target=>{
      if(token===state.route&&location.hash===href&&document.activeElement===focused)focusDestination(target);
    }).catch(()=>{
      if(token===state.route)toast('章节定位失败，请重新打开此目录项。');
    });
  }
  function findTreePath(nodes,target,path=[]){for(const node of nodes){const next=path.concat(node);if(node.id===target)return next;const found=findTreePath(node.children,target,next);if(found.length)return found;}return [];}
  function sidebarBranch(node,path,index){if(!node.children.length)return '';return node.children.map(child=>{const active=path[index+1]===child;const nested=active?sidebarBranch(child,path,index+1):'';return `<a href="${routeNode({section:child.section,node:child.id})}" class="sidebar-node-link${active?' active':''}"${active?' aria-current="page"':''}>${esc(child.label)} <span>${nfmt(nodeDescendantPages(child).length)}</span></a>${nested?`<div class="sidebar-nested">${nested}</div>`:''}`;}).join('');}
  function sidebar(p){const path=findTreePath(state.tree,p.treeId||'',[]),activeRoot=path[0]||state.tree.find(n=>n.section===p.section);const sections=state.tree.map(root=>{const open=root===activeRoot,count=nfmt(nodeDescendantPages(root).length);return `<details class="sidebar-section"${open?' open':''}><summary><span>${esc(root.label)}</span><span>${count}</span></summary><nav><a class="sidebar-topic-link${root===activeRoot?' active':''}" href="${routeNode({section:root.section})}">本主题全部文档 <span>${count}</span></a>${open?sidebarBranch(root,path,0):''}</nav></details>`;}).join('');return `<aside class="document-sidebar" id="document-sidebar"><div class="document-sidebar-head"><div><div class="sidebar-kicker">DEVELOPERS</div><div class="sidebar-title">${esc(sectionName(p.section))}</div></div></div><a class="sidebar-home" href="#/docs">← 返回文档目录</a><div class="sidebar-label">学习路径</div>${sections}</aside>`;}
  async function renderDoc(id,params,token){const progressGeneration=state.progressGeneration;const p=state.byId.get(String(id));if(!p)throw new Error('此文档不存在于 Developers V8.2');setNav('docs');title(p.title);let doc=cacheGet(state.docs,p.id);if(!doc){doc=await getJSON('data/docs/'+encodeURIComponent(p.id)+'.json');cachePut(state.docs,p.id,doc,DOC_CACHE_LIMIT);}if(token!==state.route)return;state.currentDoc=p.id;const idx=state.pages.findIndex(x=>x.id===p.id),prev=state.pages[idx-1],next=state.pages[idx+1];main.innerHTML=`<div class="document-shell">${sidebar(p)}<div class="document-main"><nav class="article-browse-tools" aria-label="移动阅读导航"></nav><div class="document-breadcrumb"><a href="#/docs">文档</a><span>/</span><a href="${routeNode({section:p.section})}">${esc(sectionName(p.section))}</a>${p.pathSegments?.length?`<span>/</span><span>${esc(p.pathSegments.join(' / '))}</span>`:''}</div><h1 class="document-title">${esc(p.title)}</h1><div class="document-toolbar"><div><span class="badge">${p.historical?'历史快照':'非官方中文译本'}</span><span>${esc(p.snapshotDate||doc.snapshotDate||state.meta?.snapshotDate||'快照')}</span><a href="${safeURL(doc.url||p.url)}" target="_blank" rel="noopener noreferrer">官方原文 ↗</a></div>${readButton(p,true)}</div>${p.historical&&available(p)?'<p class="notice">此页保留历史译文。请查看官方原文了解当前文档状态。</p>':''}${available(p)?'':`<div class="notice warning"><strong>官方来源不可用</strong><p>此页面没有可用的官方快照，本站不编造正文。</p></div>`}<article class="article-content" id="article-content"></article><p class="document-provenance">中文内容是学习译本；如有冲突请以官方英文原文为准。${doc.sourceSha?`<br>来源 SHA-256：<code>${esc(doc.sourceSha)}</code>`:''}</p><nav class="document-pagination">${prev?`<a href="${routeDoc(prev.id)}"><small>← 上一篇</small>${esc(prev.title)}</a>`:'<span></span>'}${next?`<a href="${routeDoc(next.id)}"><small>下一篇 →</small>${esc(next.title)}</a>`:'<span></span>'}</nav></div><aside class="document-toc" aria-label="本页导航与词汇"><section class="article-toc-section"><details class="article-toc-disclosure" open><summary><span>本页内容</span><span class="toc-count">${nfmt((doc.toc||[]).length)}</span></summary><nav class="article-toc-links" aria-label="本页内容">${(doc.toc||[]).length?(doc.toc||[]).map(h=>`<a class="level-${Number(h.level)||2}" href="${routeDoc(p.id,h.id)}">${esc(h.title)}</a>`).join(''):'<p class="article-rail-empty">此页没有分节标题。</p>'}</nav></details></section><section class="article-terms-section" id="article-terms" aria-label="本文词汇"><div class="article-terms-heading"><h2>本文词汇</h2></div><p class="article-rail-empty" role="status">正在载入关联词汇…</p></section></aside></div>`;const article=$('#article-content');article.replaceChildren(sanitize(doc.html||''));hideDuplicateArticleTitle(article,p.title);prepareArticle(article);renderArticleTerms(p,doc,token);mountBrowsePanel({aside:$('#document-sidebar'),host:$('.article-browse-tools'),target:$('.document-title'),title:'文档目录',button:'文档目录',summary:()=>sectionName(p.section)});mountBrowsePanel({aside:$('.document-toc'),host:$('.article-browse-tools'),target:$('.document-title'),title:'本页目录与词汇',button:'本页目录与词汇',summary:()=>`${nfmt((doc.toc||[]).length)} 个分节 · 本文词汇`});const sectionTarget=params.get('anchor')?await jumpAnchor(params.get('anchor'),token):null;
    if(token===state.route&&progressGeneration===state.progressGeneration){touchRecent(p.id);persistProgress(false);}
    return sectionTarget;
  }

  function hideDuplicateArticleTitle(article,pageTitle){
    const h=$('h1',article);if(!h)return;
    const normalized=value=>String(value||'').normalize('NFKC').replace(/\s+/g,'').trim();
    const before=document.createRange();before.selectNodeContents(article);before.setEndBefore(h);
    if(normalized(h.textContent)===normalized(pageTitle)&&!before.cloneContents().textContent.trim()){h.classList.add('article-heading-duplicate');h.setAttribute('aria-hidden','true');}
  }
  async function renderArticleTerms(p,doc,token){
    const panel=$('#article-terms');if(!panel)return;
    try{
      await ensureGlossary();if(token!==state.route||state.currentDoc!==p.id||!panel.isConnected)return;
      const ids=new Set((doc.terms||[]).map(x=>String(typeof x==='string'?x:x.term_id||x.id||'')).filter(id=>state.termById.has(id)));
      for(const id of state.termsByDoc.get(String(p.id))||[])ids.add(id);
      const terms=[...ids].filter(id=>articleTermAllowed(p.id,id)).map(id=>state.termById.get(id)).filter(Boolean);
      panel.innerHTML=`<div class="article-terms-heading"><h2>本文词汇</h2><span class="article-terms-count">${nfmt(terms.length)}</span></div>${terms.length?`<div class="article-terms-list">${terms.map(t=>`<a class="article-term-card" href="#/term/${encodeURIComponent(t.term_id)}"><span class="article-term-name">${esc(t.term_en)}</span><span class="article-term-zh">${esc(t.title_zh)}</span>${termExplanation(t.plain_explanation_zh||'打开词条查看释义与使用示例。')}</a>`).join('')}</div><p class="article-terms-note">根据已有词汇关联整理，部分匹配待复核。</p>`:'<p class="article-rail-empty">此页尚未记录可核实的词汇关联。</p>'}<a class="article-glossary-link" href="#/glossary">浏览完整词汇表 <span aria-hidden="true">↗</span></a>`;
    }catch(e){
      if(token===state.route&&panel.isConnected){panel.innerHTML=`<div class="article-terms-heading"><h2>本文词汇</h2></div><p class="article-rail-empty" role="alert">词汇无法载入：${esc(e?.message||'资料读取失败。')}</p><button type="button" class="text-button article-terms-retry">重新载入</button>`;$('.article-terms-retry',panel).onclick=()=>renderArticleTerms(p,doc,token);}
    }
  }

  async function ensureSearch(){
    if(state.searchRows)return state.searchRows;
    if(!state.searchPromise){
      const request=getJSON('data/search.json').then(data=>{
        const rows=Array.isArray(data)?data:(data.pages||[]);
        if(state.searchPromise===request&&$('#search-dialog').open)state.searchRows=rows;
        return rows;
      }).catch(error=>{
        if(state.searchPromise===request)state.searchPromise=null;
        throw error;
      });
      state.searchPromise=request;
    }
    return state.searchPromise;
  }
  function releaseSearchCache(){if(!$('#search-dialog')?.open){state.searchRows=null;state.searchPromise=null;}}
  function normalizeSearchText(value){return String(value||'').toLocaleLowerCase().replace(/([\u3400-\u4dbf\u4e00-\u9fff])\s+(?=[\u3400-\u4dbf\u4e00-\u9fff])/g,'$1');}
  function titleHits(q){const a=[];for(const p of state.pages){const text=normalizeSearchText(p.title+' '+p.summary+' '+p.pathSegments.join(' '));if(text.includes(q))a.push({p,text:p.summary||p.title});}return a;}
  async function fullHits(q,token,titleIds){const rows=await ensureSearch(),hits=[];for(let i=0;i<rows.length;i+=180){if(token!==state.searchToken)return [];for(const row of rows.slice(i,i+180)){const p=state.byId.get(String(row.id));if(p&&!titleIds.has(p.id)&&normalizeSearchText(row.text).includes(q))hits.push({p,text:String(row.text||'')});}await new Promise(r=>setTimeout(r,0));}return hits;}
  function renderSearchHits(hits,label){
    const results=$('#search-results'),status=$('#search-status');
    results.innerHTML=hits.length?'<div class="search-hit-list"></div><div class="list-append-control"><button type="button" class="button secondary small search-more">继续显示结果</button></div>':'<div class="search-empty">没有找到匹配结果。</div>';
    let rendered=0;const list=$('.search-hit-list',results),more=$('.search-more',results);
    const append=()=>{
      const previous=rendered,next=Math.min(rendered+60,hits.length),hadFocus=document.activeElement===more;
      list?.insertAdjacentHTML('beforeend',hits.slice(previous,next).map(h=>`<a class="search-hit" href="${routeDoc(h.p.id)}"><strong>${esc(h.p.title)}</strong><small>${esc(sectionName(h.p.section))}</small><p>${esc(String(h.text).slice(0,180))}</p></a>`).join(''));
      rendered=next;status.textContent=`${label} ${nfmt(hits.length)} 个结果 · 已显示 ${nfmt(rendered)} / ${nfmt(hits.length)}`;
      if(more){more.hidden=rendered>=hits.length;more.textContent=`继续显示 ${nfmt(Math.min(60,hits.length-rendered))} 个结果（剩余 ${nfmt(hits.length-rendered)} 个）`;if(hadFocus&&more.hidden)$$('.search-hit',list)[previous]?.focus({preventScroll:true});}
    };
    if(more)more.onclick=append;append();
  }
  async function runSearch(full=false){
    const input=$('#search-input'),results=$('#search-results'),status=$('#search-status');
    const q=normalizeSearchText(input.value.trim()),token=++state.searchToken;
    results.removeAttribute('aria-busy');
    if(!q){status.textContent='先从标题与目录开始';results.innerHTML='<div class="search-empty">试试“工具调用”“智能体”或“Responses API”</div>';return;}
    const hits=titleHits(q);
    if(!full){renderSearchHits(hits,'标题与目录找到');return;}
    results.replaceChildren();
    results.setAttribute('aria-busy','true');
    status.textContent='正在分批搜索正文…';
    const active=()=>token===state.searchToken&&$('#search-dialog').open;
    let bodyHits;
    try{bodyHits=await fullHits(q,token,new Set(hits.map(hit=>hit.p.id)));}
    catch{
      if(!active())return;
      results.removeAttribute('aria-busy');
      renderSearchHits(hits,'正文索引无法载入 · 标题与目录找到');
      return;
    }
    if(!active())return;
    results.removeAttribute('aria-busy');
    renderSearchHits(hits.concat(bodyHits),'标题与正文找到');
  }

  function errorView(e){
    main.innerHTML=`<section class="error-panel"><h1>学习文档暂时无法打开</h1><p>请检查网络或重新载入页面。使用本地版时，请通过“开始学习.cmd”启动，并保持“网站文件”中的文件完整。</p><details><summary>查看错误</summary>${esc(e?.message||e)}</details><button type="button" class="button" id="retry-load">重新载入</button>${state.catalog?'<a class="button secondary" href="#/home">返回首页</a>':''}</section>`;
    $('#retry-load').onclick=()=>location.reload();
  }
  async function route(){
    if(!state.catalog)return;
    const href=location.hash;
    const focusRoute=routeLinkTarget===href&&routeLinkTarget!=='';
    routeLinkTarget='';
    disposeBrowsePanels();releaseSearchCache();releaseDocList();releaseGlossaryNavigation();
    const token=++state.route;
    const raw=href.replace(/^#/,'')||'/home',split=raw.indexOf('?');
    const path=split>=0?raw.slice(0,split):raw,params=new URLSearchParams(split>=0?raw.slice(split+1):'');
    const parts=path.split('/').filter(Boolean).map(part=>{try{return decodeURIComponent(part);}catch{return part;}});
    const page=parts[0]||'home';
    if(!params.get('anchor'))window.scrollTo({top:0,left:0,behavior:'instant'});
    let sectionTarget,focusChanged=false;
    const recordFocus=()=>{focusChanged=true;};
    if(focusRoute)document.addEventListener('focusin',recordFocus);
    try{
      if(['doc','glossary','term'].includes(page))main.innerHTML='<div class="initial-state"><span class="loader"></span><p>正在打开…</p></div>';
      if(page==='home')renderHome();
      else if(page==='docs')renderDocs(params);
      else if(page==='doc')sectionTarget=await renderDoc(parts[1],params,token);
      else if(page==='glossary')await renderGlossary(token,params);
      else if(page==='term')await renderTerm(parts[1],token);
      else if(page==='progress')renderProgress();
      else if(page==='help')renderHelp();
      else throw new Error('页面地址不存在');
    }catch(e){if(token===state.route)errorView(e);}
    finally{if(focusRoute)document.removeEventListener('focusin',recordFocus);}
    if(focusRoute&&!focusChanged&&token===state.route&&location.hash===href)focusDestination(sectionTarget||$('h1',main)||main);
  }
  function refreshProgressView(){
    $$('[data-read-id]').forEach(button=>{const id=button.dataset.readId;if(state.byId.has(id))updateReadButton(button,id);});
    const current=document.activeElement,left=window.scrollX,top=window.scrollY;
    if($('#docs-list'))renderDocList($('#docs-status')?.value||'all',{preserveLimit:true,preserveFocus:true});
    else if($('#export-progress'))renderProgress({preserveFocus:true});
    else if($('.home-stats'))renderHome();
    else return;
    if(current&&!current.isConnected&&document.activeElement===document.body){
      const href=current.getAttribute('href');
      const replacement=current.id?document.getElementById(current.id):
        href?$$('a[href]',main).find(link=>link.getAttribute('href')===href&&link.className===current.className):null;
      replacement?.focus({preventScroll:true});
    }
    window.scrollTo({left,top,behavior:'instant'});
  }
  function syncStoredProgress(e){
    try{if(e.storageArea&&e.storageArea!==localStorage)return;}catch{return;}
    if(e.key!==KEY&&e.key!==null)return;
    state.progressGeneration=(state.progressGeneration||0)+1;state.migrated=false;state.storageOK=true;
    if(e.key===KEY&&e.newValue!==null)loadProgress();else{state.read=Object.create(null);state.recent=[];state.progressBlocked=false;state.damagedProgress=null;}
    refreshProgressView();
  }
  function initTheme(){
    let preference='dark',density='comfortable';
    try{
      const keys=[KEY,V6_KEY,V5_KEY,V4_KEY,V3_KEY,V2_KEY,V1_KEY];
      for(const key of keys){const value=localStorage.getItem(key+'-theme');if(['dark','light','system'].includes(value)){preference=value;break;}}
      for(const key of keys){const value=localStorage.getItem(key+'-density');if(['comfortable','compact'].includes(value)){density=value;break;}}
    }catch{}
    const applyTheme=value=>{const actual=value==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):value;document.documentElement.dataset.theme=actual;document.documentElement.dataset.themePreference=value;$$('[data-theme-choice]').forEach(b=>{const active=b.dataset.themeChoice===value;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});$('#theme-toggle').setAttribute('aria-label',actual==='dark'?'打开浅色模式':'打开深色模式');try{localStorage.setItem(KEY+'-theme',value);}catch{}};
    const applyDensity=value=>{document.documentElement.dataset.density=value;$$('[data-density-choice]').forEach(b=>{const active=b.dataset.densityChoice===value;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});try{localStorage.setItem(KEY+'-density',value);}catch{}};
    applyTheme(['dark','light','system'].includes(preference)?preference:'dark');applyDensity(density==='compact'?'compact':'comfortable');
    $('#theme-toggle').onclick=()=>applyTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');
    $('#settings-open').onclick=()=>{closeBrowsePanel();$('#search-dialog').close();$('#settings-dialog').showModal();};$('#settings-close').onclick=()=>$('#settings-dialog').close();
    $$('[data-theme-choice]').forEach(b=>b.addEventListener('click',()=>applyTheme(b.dataset.themeChoice)));$$('[data-density-choice]').forEach(b=>b.addEventListener('click',()=>applyDensity(b.dataset.densityChoice)));
    matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{if(document.documentElement.dataset.themePreference==='system')applyTheme('system');});
  }
  $('#search-open').onclick=()=>{
    const dialog=$('#search-dialog');
    if(dialog.open){$('#search-input').focus();return;}
    closeBrowsePanel();
    $('#settings-dialog').close();
    dialog.showModal();
    $('#search-input').focus();
    runSearch(false);
  };
  $('#search-close').onclick=()=>$('#search-dialog').close();
  $('#search-dialog').addEventListener('close',()=>{
    if($('#search-dialog').open)return;
    state.searchToken++;
    releaseSearchCache();
  });
  $('#search-input').addEventListener('input',e=>{if(!e.isComposing)runSearch(false);});
  $('#search-run-full').onclick=()=>runSearch(true);
  $('#search-input').addEventListener('keydown',e=>{
    if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229&&$('#search-fulltext').checked)runSearch(true);
  });
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#search-open').click();}
  });
  document.addEventListener('click',e=>{const b=e.target.closest('[data-read-id]');if(b)toggleRead(b.dataset.readId);});
  $('#progress-file').addEventListener('change',e=>importProgress(e.target.files[0]));
  document.addEventListener('click',handleRouteLink);
  window.addEventListener('hashchange',e=>{if(new URL(e.newURL).hash===location.hash)route();});
  window.addEventListener('storage',syncStoredProgress);
  const visualViewport=window.visualViewport;
  if(visualViewport){
    const searchDialog=$('#search-dialog');
    const syncSearchViewport=()=>{
      const unzoomed=visualViewport.scale===1;
      searchDialog.style.setProperty('--search-visible-height',unzoomed?visualViewport.height+'px':'');
      searchDialog.style.setProperty('--search-viewport-top',unzoomed?visualViewport.offsetTop+'px':'');
      searchDialog.classList.toggle('compact-viewport',unzoomed&&visualViewport.height<490);
    };
    visualViewport.addEventListener('resize',syncSearchViewport);
    visualViewport.addEventListener('scroll',syncSearchViewport);
    syncSearchViewport();
  }
  initTheme(); Promise.all([getJSON('data/catalog.json'),getJSON('data/meta.json')]).then(([c,m])=>{state.catalog=c;state.meta=m;normalizeCatalog(c);loadTree();loadProgress();route();if($('#search-dialog').open)runSearch(false);}).catch(errorView);
})();









