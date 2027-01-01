
(function loadSharedExperienceStyles(){
  const styles=[
    ['data-site-design','/site-design.css?v=20270101-v55']
  ];
  styles.forEach(([marker,href])=>{
    if(document.querySelector('link['+marker+']'))return;
    const link=document.createElement('link');
    link.rel='stylesheet';
    link.href=href;
    link.setAttribute(marker,'true');
    document.head.appendChild(link);
  });
})();

const standardNavItems=[
  ['/index.html','Início',''],
  ['/noticias.html','Notícias',''],
  ['/sobre.html','Sobre',''],
  ['/contato.html','Contato','']
];

function normalizeMenu(menu){
  menu.setAttribute('aria-label','Navegação principal');
  const existing=[...menu.querySelectorAll('a')];
  const links=standardNavItems.map(([href,label,className])=>{
    const existingLink=existing.find(link=>{
      try{return new URL(link.getAttribute('href')||'',location.href).pathname===href}catch(_){return false}
    });
    const link=existingLink||document.createElement('a');
    link.setAttribute('href',href);
    link.textContent=label;
    link.classList.remove('active');
    link.removeAttribute('aria-current');
    if(className){
      link.classList.add(className);
      link.setAttribute('aria-label','Entrar na conta');
    }else{
      link.classList.remove('navAuth');
      if(href==='/index.html')link.setAttribute('aria-label','Página inicial FRIFAS BRASIL');
      else link.removeAttribute('aria-label');
    }
    return link;
  });
  menu.replaceChildren(...links);
}

(function initUnifiedSidebar(){
  if(window.__FRIFAS_SIDEBAR_READY__)return;
  const header=document.querySelector('.siteHeader');
  const headerInner=header?.querySelector('.headerInner');
  if(!header||!headerInner||!document.body)return;

  const candidates=[...header.querySelectorAll('nav.mobileNav,nav.desktopNav,nav#nav')];
  const nav=candidates[0];
  if(!nav)return;

  normalizeMenu(nav);
  candidates.filter(candidate=>candidate!==nav).forEach(candidate=>candidate.remove());

  const sidebar=document.createElement('aside');
  sidebar.className='appSidebar';
  sidebar.id='appSidebar';
  sidebar.setAttribute('aria-label','Menu principal do FRIFAS BRASIL');
  sidebar.setAttribute('aria-hidden','true');
  sidebar.tabIndex=-1;

  const sidebarHeader=document.createElement('div');
  sidebarHeader.className='appSidebarHeader';
  const mark=document.createElement('span');
  mark.className='appSidebarMark';
  mark.setAttribute('aria-hidden','true');
  mark.textContent='F';
  const brand=document.createElement('span');
  brand.className='appSidebarBrand';
  brand.append(document.createTextNode('FRIFAS BRASIL'));
  const subtitle=document.createElement('small');
  subtitle.textContent='NOTÍCIAS DE FREE FIRE';
  brand.appendChild(subtitle);
  sidebarHeader.append(mark,brand);
  sidebar.appendChild(sidebarHeader);

  nav.classList.remove('mobileNav');
  nav.classList.add('desktopNav');
  nav.id='appSidebarNav';
  nav.setAttribute('aria-label','Navegação principal');
  sidebar.appendChild(nav);

  const footer=document.createElement('div');
  footer.className='appSidebarFooter';
  const footerStrong=document.createElement('strong');
  footerStrong.textContent='FRIFAS BRASIL';
  footer.append(footerStrong,document.createTextNode('Notícias e atualizações de Free Fire'));
  sidebar.appendChild(footer);

  const oldWrapper=header.querySelector('.mobileMenu');
  if(oldWrapper)oldWrapper.remove();
  header.querySelectorAll('#menuBtn,.menuToggle').forEach(element=>element.remove());
  header.querySelectorAll('label[for="menuBtn"]').forEach(element=>element.remove());


  const toggle=document.createElement('button');
  toggle.type='button';
  toggle.id='appSidebarToggle';
  toggle.className='appSidebarToggle';
  toggle.setAttribute('aria-controls','appSidebar');
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-label','Abrir menu principal');
  toggle.textContent='☰';

  const backdrop=document.createElement('button');
  backdrop.type='button';
  backdrop.className='appSidebarBackdrop';
  backdrop.setAttribute('aria-label','Fechar menu principal');
  backdrop.setAttribute('aria-hidden','true');
  backdrop.disabled=true;

  headerInner.appendChild(toggle);
  document.body.append(sidebar,backdrop);

  const mobileQuery=window.matchMedia('(max-width: 760px)');
  const isMobile=()=>mobileQuery.matches;
  let isOpen=false;

  
  const placeNav=()=>{
    if(isMobile()){
      nav.classList.remove('headerNav');
      nav.id='appSidebarNav';
      if(nav.parentElement!==sidebar)sidebar.insertBefore(nav,footer);
      toggle.hidden=false;
    }else{
      nav.classList.add('headerNav');
      nav.id='headerNav';
      if(nav.parentElement!==headerInner)headerInner.insertBefore(nav,toggle);
      toggle.hidden=true;
    }
  };

  document.addEventListener('frifas:close-sidebar',()=>setOpen(false));
  const setOpen=(open,options={})=>{
    isOpen=Boolean(open);
    document.body.classList.toggle('appSidebarOpen',isOpen&&isMobile());
    document.body.classList.remove('appSidebarCollapsed');
    toggle.setAttribute('aria-expanded',String(isOpen));
    toggle.setAttribute('aria-label',isOpen?'Fechar menu principal':'Abrir menu principal');
    toggle.textContent=isOpen?'×':'☰';
    sidebar.setAttribute('aria-hidden',String(isMobile()&&!isOpen));
    sidebar.inert=isMobile()&&!isOpen;
    backdrop.setAttribute('aria-hidden',String(!isOpen));
    backdrop.disabled=!isOpen;
    if(isOpen&&options.focusFirst&&isMobile()){
      const first=sidebar.querySelector('a[href]');
      if(first)first.focus();
    }else if(!isOpen&&options.restoreFocus){
      toggle.focus();
    }
  };

  const getFocusable=()=>[...sidebar.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(element=>!element.hidden);
  toggle.addEventListener('click',()=>setOpen(!isOpen,{focusFirst:true}));
  backdrop.addEventListener('click',()=>setOpen(false,{restoreFocus:true}));
  nav.addEventListener('click',event=>{
    if(event.target.closest('a')&&isMobile())setOpen(false);
  });
  document.addEventListener('keydown',event=>{
    if(!isOpen)return;
    if(event.key==='Escape'){
      event.preventDefault();
      setOpen(false,{restoreFocus:true});
      return;
    }
    if(event.key==='Tab'&&isMobile()){
      const focusable=getFocusable();
      if(!focusable.length){event.preventDefault();sidebar.focus();return;}
      const first=focusable[0],last=focusable[focusable.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    }
  });
  mobileQuery.addEventListener?.('change',()=>{placeNav();setOpen(false);});
  window.addEventListener('pageshow',()=>setOpen(false));
  placeNav();
  setOpen(false);
  const currentPath=location.pathname.replace(/\/+$/,'')||'/';
  nav.querySelectorAll('a[href]').forEach(link=>{
    const path=new URL(link.href,location.href).pathname.replace(/\/+$/,'')||'/';
    if(path===currentPath||(currentPath==='/'&&path==='/index.html')){
      link.classList.add('active');
      link.setAttribute('aria-current','page');
    }
  });
  window.__FRIFAS_SIDEBAR_READY__=true;
})();

async function shareArticle(){
  const data={title:document.title,text:'Veja esta matéria no FRIFAS BRASIL',url:location.href};
  try{
    if(navigator.share){await navigator.share(data);return;}
    if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(location.href);alert('Link da matéria copiado!');return;}
    const temp=document.createElement('textarea');temp.value=location.href;temp.setAttribute('readonly','');temp.style.position='fixed';temp.style.opacity='0';document.body.appendChild(temp);temp.select();const copied=document.execCommand('copy');temp.remove();if(copied){alert('Link da matéria copiado!');return;}window.prompt('Copie o link da matéria:',location.href);
  }catch(e){
    if(e&&e.name==='AbortError')return;
    try{window.prompt('Copie o link da matéria:',location.href)}catch(_){}
  }
}
document.querySelectorAll('.reveal').forEach(el=>el.classList.add('visible'));

document.querySelectorAll('img').forEach(img=>{
  img.addEventListener('error',()=>{
    console.warn('Falha de imagem:',img.currentSrc||img.src);
    const visual=img.closest('.newsVisual,.newsThumb,.imageVisual,.imageThumb,.featuredImage,.articleMedia');
    if(visual){visual.classList.add('imageLoadError');}
    img.hidden=true;
  },{once:true});
});

(function frifasEditorialBrand(){
  const article=document.querySelector('article.article');
  if(!article)return;
  const head=article.querySelector('.articleHead');
  if(head&&!head.querySelector('.frifasEditorialSeal')){
    const seal=document.createElement('div');
    seal.className='frifasEditorialSeal';
    seal.setAttribute('aria-label','Conteúdo editorial FRIFAS BRASIL');
    seal.innerHTML='<span>FRIFAS BRASIL</span><small>CONTEÚDO EDITORIAL</small>';
    const meta=head.querySelector('.meta');
    if(meta)meta.insertAdjacentElement('afterend',seal);else head.appendChild(seal);
  }
  const media=article.querySelector('.articleMedia');
  if(media&&!media.querySelector('.frifasMediaBrand')){
    const brand=document.createElement('div');
    brand.className='frifasMediaBrand';
    brand.textContent='FRIFAS BRASIL';
    brand.setAttribute('aria-hidden','true');
    media.appendChild(brand);
  }
})();

(function preserveEditorialSources(){
  document.querySelectorAll('a.sourceLink[href]').forEach(link=>{
    if(!/^https?:/i.test(link.href)) return;
    link.target='_blank';
    const rel=new Set((link.getAttribute('rel')||'').split(/\s+/).filter(Boolean));
    rel.add('noopener');
    rel.add('noreferrer');
    link.setAttribute('rel',[...rel].join(' '));
    if(!link.getAttribute('aria-label')&&!link.textContent.trim()){
      link.setAttribute('aria-label','Abrir fonte externa');
    }
  });
})();

(function frifasDiscoveryTools(){
  const article=document.querySelector('article.article');
  if(article){
    const body=article.querySelector('.articleBody');
    if(body&&!body.querySelector('.share')){
      const share=document.createElement('div');share.className='share reveal';
      const label=document.createElement('b');label.textContent='Compartilhe esta matéria';
      const button=document.createElement('button');button.type='button';button.textContent='Compartilhar matéria';
      button.addEventListener('click',()=>{if(typeof shareArticle==='function')shareArticle();});
      share.append(label,button);body.appendChild(share);
    }
    if(!article.querySelector('.relatedNews')){
      const section=document.createElement('section');section.className='relatedNews';section.setAttribute('aria-labelledby','frifasRelatedTitle');
      const heading=document.createElement('h2');heading.id='frifasRelatedTitle';heading.textContent='Leia também';
      const grid=document.createElement('div');grid.className='relatedGrid';section.append(heading,grid);
      article.appendChild(section);
      const currentPath=location.pathname.split('/').pop();
      const articleTitle=article.querySelector('h1')?.textContent||document.title;
      const keywords=articleTitle.toLowerCase().split(/[^a-z0-9áéíóúãõç]+/i).filter(word=>word.length>3);
      fetch(new URL('/index.html',location.origin).href,{cache:'force-cache'}).then(response=>response.ok?response.text():'').then(html=>{
        if(!html)return;
        const doc=new DOMParser().parseFromString(html,'text/html');
        const cards=[...doc.querySelectorAll('.portalCard[href],.portalLead[href]')].map(card=>({
          href:card.getAttribute('href'),
          title:card.querySelector('.portalCardTitle,.portalLeadTitle,h2,h3,h4')?.textContent?.trim()||'',
          description:card.querySelector('.portalCardText,.portalLeadText,p')?.textContent?.trim()||''
        })).filter(item=>item.href&&item.title&&!item.href.endsWith(currentPath));
        cards.sort((a,b)=>{
          const score=item=>keywords.reduce((sum,word)=>sum+((item.title+' '+item.description).toLowerCase().includes(word)?1:0),0);
          return score(b)-score(a);
        });
        const selected=cards.slice(0,3);
        if(!selected.length){selected.push({href:'/noticias.html',title:'Ver todas as notícias'});}
        selected.forEach(item=>{const link=document.createElement('a');link.href=new URL(item.href,location.origin+'/').href;const span=document.createElement('span');span.textContent=item.title;link.appendChild(span);grid.appendChild(link);});
      }).catch(()=>{});
    }
    const canonical=document.querySelector('link[rel="canonical"]')?.href||location.href;
    if(!document.querySelector('script[data-frifas-breadcrumb]')){
      const crumb=document.createElement('script');crumb.type='application/ld+json';crumb.dataset.frifasBreadcrumb='true';
      crumb.textContent=JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[
        {'@type':'ListItem','position':1,'name':'Início','item':'https://frifasbrasil.com.br/'},
        {'@type':'ListItem','position':2,'name':'Notícias','item':'https://frifasbrasil.com.br/noticias.html'},
        {'@type':'ListItem','position':3,'name':article.querySelector('h1')?.textContent||document.title,'item':canonical}
      ]});
      document.head.appendChild(crumb);
    }
  }
})();

(function improveAccessibilityAndLinkSafety(){
  if (document.body && !document.querySelector('.skip-link')) {
    const main = document.querySelector('main');
    if (main) {
      if (!main.id) main.id = 'conteudo-principal';
      const skip = document.createElement('a');
      skip.className = 'skip-link';
      skip.href = '#' + main.id;
      skip.textContent = 'Pular para o conteúdo';
      document.body.insertBefore(skip, document.body.firstChild);
    }
  }
  document.querySelectorAll('a[target="_blank"]').forEach(link => {
     const rel = new Set((link.getAttribute('rel') || '').split(/\s+/).filter(Boolean));
    rel.add('noopener');
    rel.add('noreferrer');
    link.setAttribute('rel', [...rel].join(' '));
  });
  document.querySelectorAll('img').forEach((img, index) => {
    if (!img.hasAttribute('decoding')) img.decoding = 'async';
    if (index > 1 && !img.hasAttribute('loading') && !img.closest('header, .siteHeader, .brand')) img.loading = 'lazy';
  });
})();

(function standardizeArticlePresentation(){
  const main = document.querySelector('main, article, .articleContent, .materiaConteudo');
  if (!main) return;

  const shares = [...main.querySelectorAll('.share')];
  shares.slice(1).forEach(block => block.remove());
  const firstShare = shares[0];
  if (firstShare) {
    const label = firstShare.querySelector('b, strong');
    if (label) label.textContent = 'Compartilhe esta matéria';
    const button = firstShare.querySelector('button');
    if (button) button.textContent = 'Compartilhar matéria';
  }

})();

(function removeThirdPartyAnchors(){
  const ownHosts = new Set(['frifasbrasil.com.br','www.frifasbrasil.com.br','paulogame35.github.io','api.whatsapp.com','wa.me','www.instagram.com','instagram.com','www.youtube.com','youtube.com','www.youtube-nocookie.com','youtube-nocookie.com','adssettings.google.com']);
  function clean(root){
    const anchors = [];
    if(root instanceof Element && root.matches('a[href]')) anchors.push(root);
    if(root.querySelectorAll) anchors.push(...root.querySelectorAll('a[href]'));
    anchors.forEach(anchor=>{
      const raw = anchor.getAttribute('href');
      if(!raw || /^(#|mailto:|tel:|javascript:)/i.test(raw.trim())) return;
      let url;
      try { url = new URL(raw, document.baseURI); } catch (_) { return; }
      if((url.protocol === 'http:' || url.protocol === 'https:') && !ownHosts.has(url.hostname.toLowerCase())){
        anchor.removeAttribute('href');
        anchor.removeAttribute('target');
        anchor.removeAttribute('rel');
        anchor.setAttribute('data-third-party-link-removed','true');
        anchor.setAttribute('aria-disabled','true');
        anchor.style.cursor='default';
        anchor.style.textDecoration='none';
        anchor.addEventListener('click',event=>event.preventDefault());
      }
    });
  }
  clean(document);
  const observer = new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{if(node.nodeType===Node.ELEMENT_NODE)clean(node)})));
  if(document.documentElement) observer.observe(document.documentElement,{childList:true,subtree:true});
})();

(function frifasHelper(){
  if(window.__FRIFAS_HELPER__||!document.body)return;
  window.__FRIFAS_HELPER__=true;
  const answers={
    ultimas:'As mais novas ficam no topo da <a href="/noticias.html">página de notícias</a>. A última que saiu foi a <a href="/virada-suprema-ruinas-da-alvorada-free-fire-dezembro-2026.html">Virada Suprema com o Conjunto Ruínas da Alvorada</a>, no Natal.',
    ob56:'A atualização OB56 está explicada em <a href="/free-fire-ob56-notas-atualizacao-dezembro-2026.html">Free Fire OB56: veja as principais novidades</a>, com as mudanças em Bermuda e os ajustes de personagens.',
    passe:'O Passe Booyah de dezembro é a <a href="/passe-booyah-fruit-frenzy-feira-fatal-dezembro-2026.html">Feira Fatal</a>, com Banan Ana e Melan Silvio, até 31 de dezembro de 2026.',
    oficial:'Olha o selo na matéria: <strong>Anúncio oficial</strong> é quando veio da Garena. <strong>Informação reportada</strong> é quando veio de site especializado, e a fonte tá citada no texto. Tem mais detalhe na <a href="/politica-editorial.html">política editorial</a>.',
    contato:'Manda pela <a href="/contato.html">página de contato</a>, que tem o Instagram do site. Se for erro numa matéria, manda o link junto.'
  };
  const btn=document.createElement('button');
  btn.type='button';btn.className='frifasHelperBtn';btn.textContent='Ajuda rápida';
  btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-expanded','false');
  const panel=document.createElement('section');
  panel.className='frifasHelper';panel.hidden=true;panel.setAttribute('role','dialog');
  panel.setAttribute('aria-label','Ajudante FRIFAS, perguntas frequentes do site');
  panel.innerHTML='<button type="button" class="frifasHelperClose" aria-label="Fechar ajudante">×</button>'
    + '<h2>Dúvidas rápidas</h2><p>Toca numa pergunta que eu te levo direto pra resposta.</p>'
    +'<div class="frifasHelperQs">'
    +'<button type="button" data-q="ultimas">Quais são as notícias mais novas?</button>'
    +'<button type="button" data-q="ob56">O que mudou na OB56?</button>'
    +'<button type="button" data-q="passe">Qual é o Passe Booyah de dezembro?</button>'
    +'<button type="button" data-q="oficial">Como sei se é oficial ou reportado?</button>'
    +'<button type="button" data-q="contato">Como falo com o FRIFAS?</button></div>'
    +'<div class="frifasHelperAnswer" aria-live="polite">Toca numa pergunta aí em cima que eu te respondo na hora.</div>';
  document.body.append(btn,panel);
  const answer=panel.querySelector('.frifasHelperAnswer');
  const setOpen=open=>{panel.hidden=!open;btn.setAttribute('aria-expanded',String(open));if(open)panel.querySelector('.frifasHelperClose').focus();};
  btn.addEventListener('click',()=>setOpen(panel.hidden));
  panel.querySelector('.frifasHelperClose').addEventListener('click',()=>{setOpen(false);btn.focus();});
  panel.addEventListener('click',event=>{
    const q=event.target.closest('[data-q]');
    if(q&&answers[q.dataset.q])answer.innerHTML=answers[q.dataset.q];
  });
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden){setOpen(false);btn.focus();}});
})();

(function frifasPolishV21(){
  const article=document.querySelector('article.article');
  if(!article)return;
  const progress=document.createElement('div');
  progress.className='readingProgress';progress.setAttribute('aria-hidden','true');
  const bar=document.createElement('span');progress.appendChild(bar);document.body.appendChild(progress);
  let ticking=false;
  const update=()=>{
    ticking=false;
    const rect=article.getBoundingClientRect();
    const total=Math.max(1,article.offsetHeight-window.innerHeight);
    const done=Math.min(1,Math.max(0,-rect.top/total));
    bar.style.transform='scaleX('+done+')';
  };
  const request=()=>{if(!ticking){ticking=true;requestAnimationFrame(update);}};
  addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});update();

  const share=article.querySelector('.share');
  if(!share||share.querySelector('.shareActions'))return;
  const oldButton=share.querySelector('button');
  const actions=document.createElement('div');actions.className='shareActions';
  const whatsapp=document.createElement('button');whatsapp.type='button';whatsapp.className='shareWhats';whatsapp.textContent='WhatsApp';
  whatsapp.addEventListener('click',async()=>{
    const data={title:document.title,text:'Veja esta matéria no FRIFAS BRASIL',url:location.href};
    try{
      if(navigator.share){await navigator.share(data);return;}
      throw new Error('sem-share-nativo');
    }catch(e){
      if(e&&e.name==='AbortError')return;
      const ok=await window.__frifasCopyLink(location.href);
      feedback.textContent=ok?'Link copiado, cola no WhatsApp.':'Não consegui copiar. Copie o endereço da página e cola no WhatsApp.';
    }
  });
  const copy=document.createElement('button');copy.type='button';copy.textContent='Copiar link';
  const feedback=document.createElement('span');feedback.className='shareFeedback';feedback.setAttribute('aria-live','polite');
  copy.addEventListener('click',async()=>{
    try{
      if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(location.href);
      else{
        const temp=document.createElement('textarea');temp.value=location.href;temp.setAttribute('readonly','');
        temp.style.position='fixed';temp.style.opacity='0';document.body.appendChild(temp);temp.select();
        document.execCommand('copy');temp.remove();
      }
      feedback.textContent='Link copiado.';
    }catch(_){feedback.textContent='Não consegui copiar agora. Copie o endereço da página.';}
  });
  if(oldButton){oldButton.textContent='Compartilhar';actions.appendChild(oldButton);}
  actions.append(whatsapp,copy);share.append(actions,feedback);
})();

(function(){
 if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){
  window.addEventListener('load',()=>{navigator.serviceWorker.register('/sw.js').then(reg=>reg.update()).catch(()=>{});});
 }
 let deferred=null;
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();deferred=event;
  const host=document.querySelector('.footerBottom');
  if(!host||host.querySelector('.installAppBtn'))return;
  const btn=document.createElement('button');
  btn.type='button';btn.className='installAppBtn';btn.textContent='Instalar aplicativo';
  btn.addEventListener('click',async()=>{
   if(!deferred)return;
   deferred.prompt();
   try{await deferred.userChoice;}catch(_){}
   deferred=null;btn.remove();
  });
  host.appendChild(btn);
 });
 window.addEventListener('appinstalled',()=>{
  const btn=document.querySelector('.installAppBtn');if(btn)btn.remove();deferred=null;
 });
})();

(function frifasCategories(){
  const bar=document.querySelector('.categoryFilter');
  if(!bar)return;
  const cards=[...document.querySelectorAll('.portalCard[data-category]')];
  const count=bar.querySelector('.catCount');
  const apply=filter=>{
    let visible=0;
    cards.forEach(card=>{const show=filter==='todas'||card.dataset.category===filter;card.hidden=!show;if(show)visible++;});
    bar.querySelectorAll('.catBtn').forEach(btn=>{const active=btn.dataset.filter===filter;btn.classList.toggle('isActive',active);btn.setAttribute('aria-pressed',String(active));});
    if(count)count.textContent=visible+(visible===1?' matéria':' matérias');
  };
  bar.addEventListener('click',event=>{
    const btn=event.target.closest('.catBtn');if(!btn)return;
    apply(btn.dataset.filter);
    history.replaceState(null,'',btn.dataset.filter==='todas'?location.pathname:'#categoria='+btn.dataset.filter);
  });
  const fromHash=(location.hash.match(/categoria=([a-z-]+)/)||[])[1];
  apply(['eventos','atualizacoes','loja-passe','geral'].includes(fromHash)?fromHash:'todas');
})();
(function frifasCountdown(){
  const cards=[...document.querySelectorAll('.countdownCard[data-end]')];
  if(!cards.length)return;
  const fmt=ms=>{
    const min=Math.floor(ms/60000),d=Math.floor(min/1440),h=Math.floor(min%1440/60),m=min%60;
    if(d>0)return d+(d===1?' dia ':' dias ')+h+'h';
    if(h>0)return h+'h '+String(m).padStart(2,'0')+'min';
    return m+'min';
  };
  const tick=()=>{
    const now=Date.now();let alive=0;
    cards.forEach(card=>{
      const start=card.dataset.start?Date.parse(card.dataset.start):0;
      const end=Date.parse(card.dataset.end);
      const timer=card.querySelector('.countdownTimer');
      if(now>=end){card.hidden=true;return;}
      alive++;card.hidden=false;
      if(timer)timer.textContent=start&&now<start?'começa em '+fmt(start-now):'termina em '+fmt(end-now);
    });
    const section=document.querySelector('.countdownSection');
    if(section)section.hidden=alive===0;
  };
  tick();setInterval(tick,30000);
})();
(function frifasWhatsAppFirst(){
  const share=document.querySelector('article.article .share');
  if(!share)return;
  const whats=share.querySelector('.shareWhats');
  if(whats){whats.textContent='Enviar no WhatsApp';const actions=share.querySelector('.shareActions');if(actions)actions.prepend(whats);}
})();
(function loadAdsWhenIdle(){
  if(!/(^\/|index\.html)$/.test(location.pathname))return;
  const start=()=>{
    if(document.querySelector('script[src*="adsbygoogle"]'))return;
    const s=document.createElement('script');
    s.async=true;s.crossOrigin='anonymous';
    s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8862104314148474';
    document.head.appendChild(s);
  };
  if('requestIdleCallback' in window)requestIdleCallback(start,{timeout:4000});
  else window.addEventListener('load',()=>setTimeout(start,1500),{once:true});
})();

// Compartilhamento robusto: share NATIVO do celular primeiro (funciona no
// navegador interno do WhatsApp e no PWA, onde link externo de share é
// bloqueado/no-op). Sem share nativo: copia o link e mostra aviso visível.
// O href api.whatsapp.com fica só como fallback sem JavaScript.
window.__frifasCopyLink=async function(url){
  try{
    if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(url);return true;}
  }catch(_){}
  try{
    const temp=document.createElement('textarea');temp.value=url;temp.setAttribute('readonly','');
    temp.style.position='fixed';temp.style.opacity='0';document.body.appendChild(temp);
    temp.select();temp.setSelectionRange(0,url.length);
    const ok=document.execCommand('copy');temp.remove();return !!ok;
  }catch(_){return false;}
};
window.__frifasShareNative=async function(data,feedback){
  try{
    if(navigator.share){await navigator.share(data);return 'share';}
    throw new Error('sem-share-nativo');
  }catch(e){
    if(e&&e.name==='AbortError')return 'abort';
    const ok=await window.__frifasCopyLink(data.url);
    if(feedback)feedback.textContent=ok?'Link copiado, cola no WhatsApp.':'Não consegui copiar. Copie este link e cola no WhatsApp: '+data.url;
    return ok?'copied':'failed';
  }
};
(function frifasShareBarNative(){
  document.querySelectorAll('.shareBarWhats').forEach(anchor=>{
    // Defesa extra: se algum limpador antigo removeu o href, restaura.
    if(!anchor.getAttribute('href')){
      anchor.setAttribute('href','https://api.whatsapp.com/send?text='+encodeURIComponent('FRIFAS BRASIL — notícias de Free Fire todo dia: https://frifasbrasil.com.br/'));
      anchor.removeAttribute('data-third-party-link-removed');
      anchor.removeAttribute('aria-disabled');
    }
    const bar=anchor.closest('.shareBar')||anchor.parentElement;
    let feedback=bar?bar.querySelector('.shareBarFeedback'):null;
    if(bar&&!feedback){
      feedback=document.createElement('span');
      feedback.className='shareBarFeedback';
      feedback.setAttribute('aria-live','polite');
      feedback.style.cssText='flex-basis:100%;color:#7ee2a8;font-weight:700;font-size:14px';
      bar.appendChild(feedback);
    }
    anchor.addEventListener('click',event=>{
      event.preventDefault();
      window.__frifasShareNative(
        {title:'FRIFAS BRASIL',text:'FRIFAS BRASIL — notícias de Free Fire todo dia',url:'https://frifasbrasil.com.br/'},
        feedback
      );
    });
  });
})();

(function videoFacade(){
  document.querySelectorAll('.videoFacade[data-youtube-id]').forEach(function(btn){
    btn.addEventListener('click',function(){
      var id=btn.getAttribute('data-youtube-id');
      if(!/^[A-Za-z0-9_-]{6,20}$/.test(id||''))return;
      var iframe=document.createElement('iframe');
      iframe.className='videoEmbed';
      iframe.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?autoplay=1&rel=0';
      iframe.title=btn.getAttribute('data-video-title')||'Vídeo do YouTube';
      iframe.loading='lazy';
      iframe.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy='strict-origin-when-cross-origin';
      iframe.allowFullscreen=true;
      btn.replaceWith(iframe);
      iframe.focus();
    });
  });
})();
