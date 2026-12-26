/* FRIFAS BRASIL — navegação única, sem menus duplicados. */
(function loadSharedExperienceStyles(){
  const styles=[
    ['data-site-design','/site-design.css?v=20261226-v29'],
    ['data-mobile-ux','/mobile-ux.css?v=20261226-v29']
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

  if(!document.querySelector('link[data-app-sidebar-css]')){
    const css=document.createElement('link');
    css.rel='stylesheet';
    css.href='/app-sidebar.css?v=20261226-v36';
    css.dataset.appSidebarCss='true';
    document.head.appendChild(css);
  }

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

  /* Desktop (PC): menu no topo, ao lado do logo, igual à página 404.
     Celular: menu dentro da gaveta lateral. O rail recolhido no desktop
     ficava vazio/cortado, por isso não é mais usado acima de 760px. */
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

// Resiliência de imagens: evita ícone quebrado sem substituir conteúdo editorial por imagem incorreta.
document.querySelectorAll('img').forEach(img=>{
  img.addEventListener('error',()=>{
    console.warn('Falha de imagem:',img.currentSrc||img.src);
    const visual=img.closest('.newsVisual,.newsThumb,.imageVisual,.imageThumb,.featuredImage,.articleMedia');
    if(visual){visual.classList.add('imageLoadError');}
    img.hidden=true;
  },{once:true});
});


// FRIFAS BRASIL — identidade editorial centralizada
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


// A lista de leitura local é inicializada na própria página de notícias.



/* FRIFAS BRASIL: preserva referências editoriais e normaliza links externos.
   Fontes são parte importante da transparência jornalística: não remover links do conteúdo. */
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


/* Matérias relacionadas e compartilhamento consistente. */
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


// Acessibilidade básica e proteção de links externos sem alterar o conteúdo editorial.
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
    // Preserva imagens iniciais importantes; adia apenas imagens posteriores abaixo da dobra.
    if (index > 1 && !img.hasAttribute('loading') && !img.closest('header, .siteHeader, .brand')) img.loading = 'lazy';
  });
})();



// FRIFAS BRASIL — padrão editorial próprio e apresentação consistente.
(function standardizeArticlePresentation(){
  const main = document.querySelector('main, article, .articleContent, .materiaConteudo');
  if (!main) return;

  // Evita chamadas duplicadas para compartilhar a mesma matéria.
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


/* Remove links clicáveis para domínios externos; preserva o texto editorial e integrações técnicas. */
(function removeThirdPartyAnchors(){
  const ownHosts = new Set(['frifasbrasil.com.br','www.frifasbrasil.com.br','paulogame35.github.io']);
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




/* Ajudante FRIFAS: respostas prontas do próprio site, sem chave, sem custo e sem enviar dados.
   Não é uma IA generativa: é um ajudante de perguntas frequentes que indica matérias do portal. */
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

/* Polimento v21: compartilhar útil e progresso de leitura leve. */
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
  whatsapp.addEventListener('click',()=>{
    const text=encodeURIComponent(document.title+'\n'+location.href);
    window.open('https://wa.me/?text='+text,'_blank','noopener,noreferrer');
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

// Aplicativo instalável: registra o service worker e oferece instalar
// só quando o navegador confirma que dá (sem botão morto).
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

// FRIFAS BRASIL — categorias, contagem regressiva e WhatsApp em destaque (v23)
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
(function frifasNewYearCountdown(){
  const section=document.querySelector('[data-ny-countdown]');
  if(!section)return;
  const target=Date.parse('2027-01-01T00:00:00-03:00');
  const hideAfter=Date.parse('2027-01-02T00:00:00-03:00');
  const units={d:section.querySelector('[data-ny="d"]'),h:section.querySelector('[data-ny="h"]'),m:section.querySelector('[data-ny="m"]'),s:section.querySelector('[data-ny="s"]')};
  const box=section.querySelector('.nyUnits');
  const done=section.querySelector('.nyDone');
  const previewBtn=section.querySelector('[data-ny-preview]');
  const pad=n=>String(n).padStart(2,'0');
  const reducedMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Fogos leves em canvas puro: sem biblioteca, partículas limitadas,
  // para sozinho e respeita prefers-reduced-motion.
  let fireworksStop=null;
  const launchFireworks=durationMs=>{
    if(reducedMotion||fireworksStop)return;
    const canvas=document.createElement('canvas');
    canvas.className='nyFireworks';
    canvas.setAttribute('aria-hidden','true');
    const close=document.createElement('button');
    close.type='button';
    close.className='nyFireworksClose';
    close.textContent='Parar fogos ✕';
    document.body.append(canvas,close);
    const ctx=canvas.getContext('2d');
    const dpr=Math.min(window.devicePixelRatio||1,1.5);
    let W=0,H=0;
    const resize=()=>{
      W=window.innerWidth;H=window.innerHeight;
      canvas.width=Math.floor(W*dpr);canvas.height=Math.floor(H*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
    };
    resize();
    window.addEventListener('resize',resize);
    const colors=['#ff7a1a','#ffd23f','#ffffff','#ff4d6d','#2dd4bf','#ffb37a'];
    const maxParticles=W<640?220:360;
    const rockets=[],particles=[];
    const started=performance.now();
    let lastLaunch=0,raf=0,stopped=false;
    const burst=(x,y)=>{
      const color=colors[Math.floor(Math.random()*colors.length)];
      const n=W<640?36:52;
      for(let i=0;i<n&&particles.length<maxParticles;i++){
        const angle=Math.random()*Math.PI*2;
        const speed=1.2+Math.random()*3.4;
        particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:1,decay:.008+Math.random()*.012,color,size:1.4+Math.random()*1.8});
      }
    };
    const frame=now=>{
      if(stopped)return;
      const elapsed=now-started;
      ctx.clearRect(0,0,W,H);
      if(elapsed<durationMs&&now-lastLaunch>420){
        lastLaunch=now;
        rockets.push({x:W*(.12+Math.random()*.76),y:H+6,vy:-(H*.011+Math.random()*3),targetY:H*(.16+Math.random()*.34),color:colors[Math.floor(Math.random()*colors.length)]});
      }
      for(let i=rockets.length-1;i>=0;i--){
        const r=rockets[i];r.y+=r.vy;
        ctx.globalAlpha=1;ctx.fillStyle=r.color;
        ctx.beginPath();ctx.arc(r.x,r.y,2.2,0,Math.PI*2);ctx.fill();
        if(r.y<=r.targetY){burst(r.x,r.y);rockets.splice(i,1);}
      }
      for(let i=particles.length-1;i>=0;i--){
        const p=particles[i];
        p.x+=p.vx;p.y+=p.vy;p.vy+=.045;p.vx*=.985;p.life-=p.decay;
        if(p.life<=0){particles.splice(i,1);continue;}
        ctx.globalAlpha=Math.max(p.life,0);ctx.fillStyle=p.color;
        ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;
      if(elapsed>=durationMs&&!rockets.length&&!particles.length){stop();return;}
      raf=requestAnimationFrame(frame);
    };
    const stop=()=>{
      if(stopped)return;stopped=true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize',resize);
      canvas.remove();close.remove();
      fireworksStop=null;
    };
    fireworksStop=stop;
    close.addEventListener('click',stop);
    raf=requestAnimationFrame(frame);
  };
  if(previewBtn){
    if(reducedMotion)previewBtn.hidden=true;
    else previewBtn.addEventListener('click',()=>launchFireworks(6000));
  }

  let celebrated=false;
  const tick=()=>{
    const now=Date.now();
    if(now>=hideAfter){section.hidden=true;return;}
    if(now>=target){
      if(box)box.hidden=true;
      if(done)done.hidden=false;
      if(previewBtn)previewBtn.hidden=true;
      if(!celebrated){
        celebrated=true;
        // Quem já estava na página na virada vê a festa; quem abre no dia
        // 1º vê uma vez por sessão, sem repetir a cada recarregamento.
        let seen=false;
        try{seen=sessionStorage.getItem('frifas-fogos-2027')==='1';sessionStorage.setItem('frifas-fogos-2027','1');}catch(e){}
        if(!seen)launchFireworks(20000);
      }
      return;
    }
    let rest=Math.floor((target-now)/1000);
    const d=Math.floor(rest/86400);rest%=86400;
    const h=Math.floor(rest/3600);rest%=3600;
    const m=Math.floor(rest/60),s=rest%60;
    if(units.d)units.d.textContent=d;
    if(units.h)units.h.textContent=pad(h);
    if(units.m)units.m.textContent=pad(m);
    if(units.s)units.s.textContent=pad(s);
  };
  tick();setInterval(tick,1000);
})();

// Novidades v34: salvar matéria neste aparelho, leitura confortável
// (A-/A+ lembrando a preferência) e voltar ao topo. Sem conta, sem login.
(function frifasReaderTools(){
  const KEY='frifas-salvos', FONT='frifas-fonte';
  const readSaved=()=>{try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v:[];}catch(_){return[];}};
  const writeSaved=list=>{try{localStorage.setItem(KEY,JSON.stringify(list.slice(0,60)));}catch(_){}};
  // Lista de salvos em Notícias
  const host=document.querySelector('[data-saved-list]');
  if(host){
    const render=()=>{
      const list=readSaved();host.textContent='';
      if(!list.length){const p=document.createElement('p');p.className='savedEmpty';p.textContent='Nenhuma matéria salva ainda. Abra uma notícia e toque em “Salvar”.';host.appendChild(p);return;}
      list.forEach(item=>{
        const row=document.createElement('div');row.className='savedItem';
        const a=document.createElement('a');a.href=item.url;a.textContent=item.title;
        const rm=document.createElement('button');rm.type='button';rm.textContent='Remover';rm.setAttribute('aria-label','Remover dos salvos: '+item.title);
        rm.addEventListener('click',()=>{writeSaved(readSaved().filter(x=>x.url!==item.url));render();});
        row.append(a,rm);host.appendChild(row);
      });
    };
    render();
  }
  // Ferramentas no artigo
  const article=document.querySelector('article.article');
  if(article){
    const body=article.querySelector('.articleBody')||article;
    const steps=[0.92,1,1.1,1.22];
    let step=1;try{const v=parseInt(localStorage.getItem(FONT),10);if(v>=0&&v<steps.length)step=v;}catch(_){}
    const applyFont=()=>{body.style.setProperty('--reader-scale',steps[step]);try{localStorage.setItem(FONT,String(step));}catch(_){}};
    applyFont();
    const tools=document.createElement('div');tools.className='readerTools';tools.setAttribute('aria-label','Ferramentas de leitura');
    const url=location.pathname.split('/').pop()||'index.html';
    const title=(article.querySelector('h1')||{}).textContent||document.title;
    const save=document.createElement('button');save.type='button';save.className='readerBtn readerSave';
    const paintSave=()=>{const on=readSaved().some(x=>x.url===url);save.textContent=on?'Salva ✓':'Salvar';save.setAttribute('aria-pressed',String(on));};
    save.addEventListener('click',()=>{
      const list=readSaved();
      if(list.some(x=>x.url===url))writeSaved(list.filter(x=>x.url!==url));
      else writeSaved([{url,title:title.trim(),savedAt:Date.now()},...list]);
      paintSave();
    });
    paintSave();
    const smaller=document.createElement('button');smaller.type='button';smaller.className='readerBtn';smaller.textContent='A-';smaller.setAttribute('aria-label','Diminuir a letra');
    smaller.addEventListener('click',()=>{step=Math.max(0,step-1);applyFont();});
    const bigger=document.createElement('button');bigger.type='button';bigger.className='readerBtn';bigger.textContent='A+';bigger.setAttribute('aria-label','Aumentar a letra');
    bigger.addEventListener('click',()=>{step=Math.min(steps.length-1,step+1);applyFont();});
    const copy=document.createElement('button');copy.type='button';copy.className='readerBtn';copy.textContent='Copiar link';
    copy.addEventListener('click',async()=>{
      try{
        if(navigator.clipboard&&window.isSecureContext)await navigator.clipboard.writeText(location.href);
        else{const t=document.createElement('textarea');t.value=location.href;t.setAttribute('readonly','');t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();}
        copy.textContent='Link copiado';setTimeout(()=>{copy.textContent='Copiar link';},2000);
      }catch(_){copy.textContent='Não consegui copiar';setTimeout(()=>{copy.textContent='Copiar link';},2000);}
    });
    const savedLink=document.createElement('a');savedLink.className='readerBtn readerSavedLink';savedLink.href='noticias.html#salvos';savedLink.textContent='Ver salvas';
    const label=document.createElement('span');label.className='readerLabel';label.textContent='Leitura';
    tools.append(label,save,smaller,bigger,copy,savedLink);
    const lead=body.querySelector('.lead');
    if(lead)lead.after(tools);else body.prepend(tools);
  }
  // Voltar ao topo, discreto, só depois de rolar
  const top=document.createElement('button');top.type='button';top.className='backTop';top.textContent='↑ Topo';top.setAttribute('aria-label','Voltar ao topo');top.hidden=true;
  top.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
  document.body.appendChild(top);
  let ticking=false;
  const onScroll=()=>{if(ticking)return;ticking=true;requestAnimationFrame(()=>{ticking=false;top.hidden=window.scrollY<700;});};
  addEventListener('scroll',onScroll,{passive:true});onScroll();
})();

/* v36: Terminando em breve + ouvir matéria + índice + reações (tudo no aparelho) */
(function(){
  var fmt=function(ms){if(ms<=0)return'Encerrado';var d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4);return d>0?('Faltam '+d+'d '+h+'h'):('Faltam '+h+'h '+m+'min');};
  var items=[].slice.call(document.querySelectorAll('.endingItem'));
  if(items.length){
    items.sort(function(a,b){return new Date(a.dataset.end)-new Date(b.dataset.end);});
    var list=items[0].parentNode;items.forEach(function(el){list.appendChild(el);});
    var tick=function(){var now=Date.now();items.forEach(function(el){var end=new Date(el.dataset.end).getTime();el.style.display=end>now?'':'none';var t=el.querySelector('.endingTimer');if(t)t.textContent=fmt(end-now);});};
    tick();setInterval(tick,30000);
  }
  var article=document.querySelector('article.article');if(!article)return;
  var body=article.querySelector('.articleBody')||article;
  var tools=body.querySelector('.readerTools');
  /* Índice rápido */
  var heads=[].slice.call(body.querySelectorAll('h2')).filter(function(x){return x.id!=='relatedTitle'&&x.textContent.trim();});
  if(heads.length>=2){
    var toc=document.createElement('nav');toc.className='articleToc';toc.setAttribute('aria-label','Índice da matéria');
    var ol=document.createElement('ol');
    heads.forEach(function(hd,i){if(!hd.id)hd.id='parte-'+(i+1);var li=document.createElement('li');var a=document.createElement('a');a.href='#'+hd.id;a.textContent=hd.textContent.trim();li.appendChild(a);ol.appendChild(li);});
    toc.innerHTML='<strong>Nesta matéria</strong>';toc.appendChild(ol);
    if(tools)tools.after(toc);else body.prepend(toc);
  }
  /* Ouvir a matéria */
  if('speechSynthesis' in window){
    var bar=document.createElement('div');bar.className='listenBar';
    var play=document.createElement('button');play.type='button';play.className='listenBtn';play.textContent='Ouvir a matéria';
    var pause=document.createElement('button');pause.type='button';pause.className='listenBtn secondary';pause.textContent='Pausar';pause.hidden=true;
    var stop=document.createElement('button');stop.type='button';stop.className='listenBtn secondary';stop.textContent='Parar';stop.hidden=true;
    var label=document.createElement('strong');label.textContent='Áudio';
    bar.append(label,play,pause,stop);
    var anchor=body.querySelector('.articleToc')||tools;
    if(anchor)anchor.after(bar);else body.prepend(bar);
    var speaking=false;
    var reset=function(){speaking=false;play.textContent='Ouvir a matéria';pause.hidden=true;stop.hidden=true;pause.textContent='Pausar';};
    play.addEventListener('click',function(){
      if(speaking&&speechSynthesis.paused){speechSynthesis.resume();pause.textContent='Pausar';return;}
      if(speaking)return;
      var parts=[];
      body.querySelectorAll('h1,h2,h3,p,li').forEach(function(n){
        if(n.closest('.readerTools,.articleToc,.listenBar,.reactions'))return;
        var t=n.textContent.replace(/\s+/g,' ').trim();if(t)parts.push(t);
      });
      var text=parts.join('. ');
      var u=new SpeechSynthesisUtterance(text);u.lang='pt-BR';u.rate=1;
      var v=speechSynthesis.getVoices().filter(function(x){return /^pt/i.test(x.lang);})[0];if(v)u.voice=v;
      u.onend=reset;u.onerror=reset;
      speechSynthesis.cancel();speechSynthesis.speak(u);speaking=true;
      play.textContent='Ouvindo…';pause.hidden=false;stop.hidden=false;
    });
    pause.addEventListener('click',function(){
      if(speechSynthesis.paused){speechSynthesis.resume();pause.textContent='Pausar';}
      else{speechSynthesis.pause();pause.textContent='Continuar';}
    });
    stop.addEventListener('click',function(){speechSynthesis.cancel();reset();});
    addEventListener('pagehide',function(){speechSynthesis.cancel();});
  }
  /* Reações no aparelho, sem contagem global inventada */
  var key='frifas-reactions-v1';var url=location.pathname.split('/').pop()||'index.html';
  var box=document.createElement('section');box.className='reactions';box.setAttribute('aria-label','Sua reação a esta matéria');
  box.innerHTML='<strong>O que você achou?</strong>';
  var row=document.createElement('div');row.className='reactionRow';
  var opts=[['curti','Curti'],['quente','Tá quente'],['tanto-faz','Tanto faz']];
  var read=function(){try{return JSON.parse(localStorage.getItem(key)||'{}');}catch(_){return{};}};
  var paint=function(){var cur=read()[url];row.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.r===cur));});};
  opts.forEach(function(o){
    var b=document.createElement('button');b.type='button';b.className='reactionBtn';b.dataset.r=o[0];b.textContent=o[1];b.setAttribute('aria-pressed','false');
    b.addEventListener('click',function(){var all=read();if(all[url]===o[0])delete all[url];else all[url]=o[0];try{localStorage.setItem(key,JSON.stringify(all));}catch(_){}paint();});
    row.appendChild(b);
  });
  box.appendChild(row);
  var note=document.createElement('small');note.textContent='Sua reação fica salva só neste aparelho.';box.appendChild(note);
  var related=body.querySelector('#relatedTitle');
  if(related&&related.parentNode)related.parentNode.insertBefore(box,related);
  else body.appendChild(box);
  paint();
})();
