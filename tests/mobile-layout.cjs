const assert = require('node:assert/strict');
const fs = require('node:fs');

const mobile = fs.readFileSync('mobile-ux.css', 'utf8');
const sidebar = fs.readFileSync('app-sidebar.css', 'utf8');
const runtime = fs.readFileSync('script.js', 'utf8');

assert.doesNotMatch(runtime, /mobile-ux\.css/, 'mobile-ux merged into site-design.css (v40)');
assert.doesNotMatch(runtime, /app-sidebar\.css/, 'sidebar CSS is merged into site-design.css (v40)');
assert.match(mobile, /@media\s*\(max-width:\s*760px\)/, 'mobile layout breakpoint must exist');
assert.match(mobile, /env\(safe-area-inset-bottom/, 'mobile layout must respect device safe areas');
assert.match(mobile, /font-size:\s*16px/, 'form controls must avoid mobile browser zoom on focus');
assert.match(mobile, /overflow-x:clip/, 'mobile must not scroll horizontally (v40: dead .fieldGrid rule pruned)');
assert.match(sidebar, /body\.appSidebarOpen \.appSidebar/, 'sidebar open state must be styled');
assert.match(sidebar, /@media\s*\(max-width:\s*760px\)/, 'sidebar must have a dedicated mobile layout');
assert.match(sidebar, /aria-current="page"/, 'current navigation item must be visually identifiable');

for (const page of ['index.html','noticias.html','free-fire-daybreak-anime-ccxp26-dezembro-2026.html','free-fire-ben-10-colaboracao-dezembro-2026.html']) {
  const html = fs.readFileSync(page, 'utf8');
  assert.match(html, /class=["'][^"']*siteHeader/, page + ' must retain the shared site header');
  assert.match(html, /script\.js/, page + ' must load the shared navigation runtime');
}

// Regressão 25/12/2026: regra global antiga de nav sobrepunha o rodapé no
// celular e o "Leia também" virava card gigante. A camada final precisa
// resetar as colunas do rodapé e manter o card relacionado compacto.
const design = fs.readFileSync('site-design.css', 'utf8');
assert.match(design, /nav\.footerCol\{[\s\S]*?position:static!important/, 'footer columns must not inherit absolute nav positioning');
assert.match(design, /\.relatedGrid a\{display:grid!important;grid-template-columns:104px/, 'related cards must stay compact on mobile');
assert.match(design, /content-visibility:visible!important/, 'mobile sections must not use estimated intrinsic heights');
const sw = fs.readFileSync('sw.js', 'utf8');
assert.match(sw, /frifas-v47/, 'service worker cache version must be bumped with the fix');
assert.match(sw, /isCode/, 'css/js must be network-first so old CSS never mixes with new HTML');
for (const page of ['index.html','noticias.html','loja-misteriosa-free-fire-furia-das-neves-dezembro-2026.html']) {
  const html = fs.readFileSync(page, 'utf8');
  assert.doesNotMatch(html, /capa-especial-frifas/, page + ' must not use the generic Especial cover');
  assert.match(html, /site-design\.css\?v=20261227-v47/, page + ' must load the v40 stylesheet');
}

// Fogos da virada 2027: leves, com prévia e respeito a reduced-motion.
assert.match(runtime, /launchFireworks\(20000\)/, 'fireworks must launch at the New Year turn');
assert.match(runtime, /data-ny-preview/, 'fireworks preview button must be wired');
assert.match(runtime, /prefers-reduced-motion/, 'fireworks must respect reduced motion');
assert.match(design, /\.nyFireworks\{position:fixed/, 'fireworks canvas must overlay without shifting layout');
const home = fs.readFileSync('index.html', 'utf8');
assert.match(home, /data-ny-preview/, 'home must offer the fireworks preview');
assert.match(home, /2027-01-01|Contagem regressiva para 2027/, 'home must keep the New Year countdown');

console.log('Mobile layout checks passed: responsive breakpoints, safe areas, sidebar and news pages.');

// Regressão 2026-12-25: faixa de últimas atualizada e sem símbolos decorativos.
{
  const fs2 = require('fs');
  for (const page of ['index.html', 'sobre.html', 'contato.html', 'noticias.html']) {
    const html = fs2.readFileSync(page, 'utf8');
    assert.ok(!html.includes('⚡') && !html.includes('◆'), page + ' must not use decorative bolt/diamond symbols');
    assert.ok(html.includes('codiguin-free-fire-como-resgatar-recompensas-gratis'), page + ' urgent strip/footer must include the latest article');
    assert.ok(!html.includes('INFORMAÇÃO REPORTADA'), page + ' badge must not shout in all caps');
  }
}

// Rodada 25/12/2026 (2): tempo de leitura, anterior/próxima, Leia também sem duplicado, 404 útil.
{
  const fs3 = require('fs');
  const art = fs3.readFileSync('virada-suprema-ruinas-da-alvorada-free-fire-dezembro-2026.html', 'utf8');
  assert.match(art, /\d+ min de leitura/, 'article must show honest reading time');
  assert.match(art, /class="prevNext"/, 'article must link previous/next article');
  const grid = art.match(/relatedGrid">([\s\S]*?)<\/div>/)[1];
  const links = [...grid.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(links).size, 3, 'related must have 3 distinct articles');
  assert.ok(!links.includes('noticias.html'), 'related must not use generic catalogue card');
  const nf = fs3.readFileSync('404.html', 'utf8');
  assert.match(nf, /errorLatest/, '404 must offer latest articles');
  assert.match(nf, /codiguin-free-fire-como-resgatar-recompensas-gratis/, '404 must link the latest article');
  const design2 = fs3.readFileSync('site-design.css', 'utf8');
  assert.match(design2, /:focus-visible/, 'visible keyboard focus required');
}

// Regressão 26/12/2026: logo do cabeçalho sobreposto à faixa "Últimas" no
// celular (prints do Cesar). A camada v28 precisa manter o logo à esquerda,
// dentro do cabeçalho opaco, e a faixa empilhada abaixo dele.
{
  const fs4 = require('fs');
  const design4 = fs4.readFileSync('site-design.css', 'utf8');
  assert.match(design4, /\.siteHeader \.headerInner>\.brand\{[^}]*order:0!important/, 'brand must stay first in the header, not centered over the strip');
  assert.match(design4, /\.siteHeader \.headerInner>\.brand\{[^}]*margin:0 auto 0 0!important/, 'brand must hug the left edge of the header');
  assert.match(design4, /\.siteHeader \.headerInner>\.brand\{[^}]*position:static!important/, 'brand must not be absolutely positioned over the strip');
  assert.match(design4, /\.urgentBar\{\s*position:relative!important;\s*z-index:1!important/, 'latest strip must stack below the sticky header');
  assert.match(design4, /\.siteHeader\{[^}]*background:#0a0c10!important/, 'header must be opaque so the strip never shows through');
  const sw4 = fs4.readFileSync('sw.js', 'utf8');
  assert.match(sw4, /frifas-v47/, 'service worker cache must be v37 with the header fix');
}

// Regressão 26/12/2026 (2): "Matéria anterior" (nav.prevNext) herdava
// position:absolute da regra global de nav e cobria selo/data/título.
{
  const fs5 = require('fs');
  const design5 = fs5.readFileSync('site-design.css', 'utf8');
  assert.match(design5, /nav\.prevNext\{\s*position:static!important/, 'prev/next nav must stay in flow at the end of the article');
  assert.match(design5, /nav\.prevNext\{[^}]*top:auto!important/, 'prev/next nav must not pin to the top of the page');
  const sw5 = fs5.readFileSync('sw.js', 'utf8');
  assert.match(sw5, /frifas-v47/, 'service worker cache must be v37');
}

// Regressão 26/12/2026 (3): home visivelmente nova (v31) — manchete do dia,
// atalhos de categoria e destaques numerados não podem sumir.
{
  const fs6 = require('fs');
  const home6 = fs6.readFileSync('index.html', 'utf8');
  assert.match(home6, /homeLeadBadge/, 'lead story must carry the materia-do-dia badge');
  assert.match(home6, /homeChips/, 'home must show category shortcuts');
  assert.match(home6, /noticias\.html#categoria=loja-passe/, 'category shortcuts must link to filtered news');
  assert.match(home6, /homeReadBtn/, 'lead story must show a read button');
  const design6 = fs6.readFileSync('site-design.css', 'utf8');
  assert.match(design6, /counter\(sideRank\)/, 'side highlights must be numbered');
  assert.match(design6, /\.portalCard\{[^}]*border-top:4px solid var\(--accent\)/, 'cards must keep the orange top bar');
  const sw6 = fs6.readFileSync('sw.js', 'utf8');
  assert.match(sw6, /frifas-v47/, 'service worker cache must be v37');
}

// Regressão auditoria 26/12/2026 (v32, mantida na v33): chips da home e menu da 404 são <nav>
// e não podem herdar position:absolute/display:none da regra global antiga.
{
  const fs7 = require('fs');
  const design7 = fs7.readFileSync('site-design.css', 'utf8');
  assert.match(design7, /nav\.homeChips\{\s*position:static!important/, 'home chips nav must stay in flow');
  assert.match(design7, /\.siteHeader nav:not\(\.mobileNav\)\{[^}]*display:flex!important/, '404 header nav must stay visible on mobile');
  const ob56 = fs7.readFileSync('ob56-servidor-avancado-previsao-novembro-2026.html', 'utf8');
  assert.equal((ob56.match(/<div\b/g) || []).length, (ob56.match(/<\/div>/g) || []).length, 'ob56 article divs must balance');
}

// Regressão desktop/PC 26/12/2026 (v33): no computador o rail lateral
// recolhido ficava vazio e cortado (ícones nunca casavam com os hrefs) e
// não havia menu no topo. Desktop: menu no cabeçalho, sem rail, sem
// rolagem horizontal, container limitado, selos sem esticar.
{
  const fs8 = require('fs');
  const sidebar8 = fs8.readFileSync('app-sidebar.css', 'utf8');
  const design8 = fs8.readFileSync('site-design.css', 'utf8');
  const runtime8 = fs8.readFileSync('script.js', 'utf8');
  assert.match(sidebar8, /@media\(min-width:761px\)\{[\s\S]*?\.appSidebar,\.appSidebarToggle,\.appSidebarBackdrop\{display:none!important\}/, 'desktop must not show the broken sidebar rail');
  assert.match(sidebar8, /@media\(min-width:761px\)\{[\s\S]*?padding-left:0!important/, 'desktop body must not reserve rail space');
  assert.match(sidebar8, /a\[href\$="index\.html"\]::before/, 'sidebar icons must match relative hrefs');
  assert.match(runtime8, /placeNav/, 'runtime must place nav by viewport');
  assert.match(runtime8, /headerNav/, 'desktop nav must live in the header');
  assert.match(design8, /nav\.headerNav\{[^}]*display:flex!important/, 'desktop header nav must be a visible row');
  assert.match(design8, /nav\.headerNav a::after\{content:none!important/, 'active desktop nav text must not be covered by underline layer');
  assert.match(design8, /\.homeLeadBadge,\.portalCardBody \.portalCat\{justify-self:start/, 'badges must not stretch full width in grids');
  assert.match(design8, /html,body\{overflow-x:clip\}/, 'no horizontal scrolling on desktop');
  assert.match(design8, /@media\(min-width:761px\) and \(max-width:1100px\)\{[\s\S]*?\.portalGrid\{grid-template-columns:repeat\(2/, 'card grid must breathe at 1024px');
  const sw8 = fs8.readFileSync('sw.js', 'utf8');
  assert.match(sw8, /frifas-v47/, 'service worker cache must be v37 with the desktop fix');
}

// Performance regressions (PageSpeed 2026-12-27: mobile LCP 4.9s).
{
  const fs9=require('fs');
  const home=fs9.readFileSync('index.html','utf8');
  const runtime9=fs9.readFileSync('script.js','utf8');
  assert.match(home,/rel="preload" as="image"[^>]*capa-desafio-natalino-640\.svg[^>]*fetchpriority="high"/,'LCP cover must be preloaded');
  assert.match(home,/<img loading="eager"[^>]*capa-desafio-natalino-640\.svg[^>]*srcset=/,'hero cover must be eager with srcset, never lazy');
  assert.doesNotMatch(home,/<script[^>]*adsbygoogle/,'AdSense must not load in the head');
  assert.match(runtime9,/loadAdsWhenIdle/,'AdSense loads when idle via script.js');
  assert.match(runtime9,/site-design\.css\?v=20261227-v47/,'CSS fallback must use the current cache version');
}

// v40 performance: sidebar CSS merged into site-design (one less blocking request)
const home39=fs.readFileSync('index.html','utf8');
assert.doesNotMatch(home39,/app-sidebar\.css/,'app-sidebar.css must be merged, not a blocking link');
assert.match(home39,/rel="preconnect" href="https:\/\/pagead2\.googlesyndication\.com"/,'AdSense preconnect');
assert.match(home39,/rel="preload" as="script" href="script\.js\?v=20261227-v47"/,'script preload');
const sw39=fs.readFileSync('sw.js','utf8');
assert.match(sw39,/frifas-v47/,'SW v40');
assert.match(sw39,/versioned/,'versioned CSS/JS cache-first');
assert.match(sw39,/home-polish\.css\?v=20261227-v47/,'home-polish in SW core');
const design39=fs.readFileSync('site-design.css','utf8');
assert.ok(design39.length>40000,'site-design carries merged sidebar rules');
console.log('v40 performance regressions ok');

// v40 performance: CSS podado/fundido (home 4->2 bloqueantes) e capas 640w nos cards.
{
  const home40=fs.readFileSync('index.html','utf8');
  const news40=fs.readFileSync('noticias.html','utf8');
  const cssLinks=h=>[...h.matchAll(/<link[^>]*rel="stylesheet"[^>]*>/g)].length;
  assert.equal(cssLinks(home40),2,'home must have exactly 2 blocking stylesheets');
  assert.equal(cssLinks(news40),2,'noticias must have exactly 2 blocking stylesheets');
  assert.doesNotMatch(home40,/mobile-ux\.css/,'mobile-ux must be merged, not a blocking link');
  assert.ok(fs.statSync('style.css').size<80000,'style.css pruned of dead rules');
  assert.match(home40,/capa-codiguin-recompensas-640\.svg 640w/,'home cards must offer 640w covers');
  assert.match(news40,/srcset="assets\/img\/capa-[\w-]+-640\.svg 640w/,'noticias cards must offer 640w covers');
  assert.ok(fs.existsSync('assets/img/capa-loja-misteriosa-neves-640.svg'),'640w cover file exists');
  const sw40=fs.readFileSync('sw.js','utf8');
  assert.match(sw40,/frifas-v47/,'SW v40');
  assert.doesNotMatch(sw40,/mobile-ux/,'SW core must not cache merged mobile-ux');
}
console.log('v40 performance regressions ok');

// v41: pontos do Gemini conferidos (ticker acessível, breadcrumb, capa principal, box de prazo)
{
  const art41=fs.readFileSync('desafio-natalino-tickets-free-fire-dezembro-2026.html','utf8');
  const dup41=[...art41.matchAll(/<a class="urgentItem"[^>]*>/g)].filter(m=>m[0].includes('aria-hidden="true"')&&m[0].includes('tabindex="-1"'));
  assert.equal(dup41.length,5,'ticker loop copy must be aria-hidden and out of tab order');
  assert.match(art41,/"@type": "BreadcrumbList"/,'article must carry BreadcrumbList schema');
  assert.match(art41,/capa-desafio-natalino-realista\.svg"[^>]*loading="eager"[^>]*fetchpriority="high"/,'hero cover eager + fetchpriority high');
  assert.match(art41,/class="deadlineNote"[^<]*<strong>Prazo:<\/strong> encerra segunda-feira, 28\/12, às 3h59/,'deadline box under the title');
  const sw41=fs.readFileSync('sw.js','utf8');
  assert.match(sw41,/frifas-v47/,'SW v45');
}
console.log('v41 gemini-check regressions ok');

// v42: auditoria de duplicacao/navegacao (home sem repetir materia entre secoes)
{
  const home42=fs.readFileSync('index.html','utf8');
  const sec42=(id)=>{const i=home42.indexOf('id="'+id+'"');const s=home42.lastIndexOf('<section',i);const e=home42.indexOf('</section>',i);return home42.slice(s,e);};
  const cards42=(s)=>[...s.matchAll(/<a class="portalCard"[^>]*href="([^"]+)"/g)].map(m=>m[1]);
  const ult42=cards42(sec42('ultimasTitle'));
  const atu42=cards42(sec42('atualizacoesTitle'));
  assert.equal(new Set(ult42).size,ult42.length,'Ultimas sem card duplicado');
  assert.ok(!ult42.includes('desafio-natalino-tickets-free-fire-dezembro-2026.html'),'manchete nao repete em Ultimas');
  assert.ok(!ult42.includes('storm-arena-ffws-novembro-2026.html'),'materia fora do catalogo nao fica na home');
  assert.ok(!atu42.some(h=>ult42.includes(h)),'Atualizacoes nao repete card de Ultimas');
  assert.ok(!sec42('eventosTitle').includes('portalCard'),'Para nao perder nada e lista de prazos, sem card duplicado');
  for (const f42 of ['guardioes-do-oeste-passe-booyah-outubro-2026.html','trilha-turbo-rock-lee-outubro-2026.html']) {
    const ps42=[...fs.readFileSync(f42,'utf8').matchAll(/<p[^>]*>(.*?)<\/p>/gs)].map(m=>m[1].replace(/<[^>]+>/g,'').trim()).filter(p=>p.length>60);
    assert.equal(new Set(ps42).size,ps42.length,f42+' sem paragrafo duplicado');
  }
}
console.log('v42 dedupe regressions ok');

// v43: logo novo + aplicativo instalavel (manifest/icones/splash)
{
  const man43=JSON.parse(fs.readFileSync('site.webmanifest','utf8'));
  assert.equal(man43.display,'standalone','app abre em tela cheia');
  assert.equal(man43.background_color,'#0a0c10','fundo da tela de abertura');
  assert.equal(man43.theme_color,'#0a0c10','cor do tema do app');
  const icons43=man43.icons.map(i=>i.src+' '+i.sizes+' '+(i.purpose||'any'));
  assert.ok(icons43.some(i=>i.includes('icon-192.svg 192x192')),'icone 192 no manifest');
  assert.ok(icons43.some(i=>i.includes('icon-512.svg 512x512')),'icone 512 no manifest');
  assert.ok(icons43.some(i=>i.includes('icon-maskable.svg')&&i.includes('maskable')),'icone maskable no manifest');
  assert.ok(man43.shortcuts&&man43.shortcuts[0].url==='/noticias.html','atalho Noticias do app');
  for (const f43 of ['favicon.svg','assets/img/icon-192.svg','assets/img/icon-512.svg','assets/img/icon-maskable.svg','assets/img/apple-touch-icon.svg','assets/img/frifas-logo.svg','assets/img/frifas-social.svg']) {
    const svg43=fs.readFileSync(f43,'utf8');
    assert.match(svg43,/<svg[^>]*viewBox=/,f43+' svg valido com viewBox');
    assert.match(svg43,/#ff6a00/,f43+' logo novo laranja');
    assert.match(svg43,/#ffd23f/,f43+' logo novo amarelo');
  }
  const sw43=fs.readFileSync('sw.js','utf8');
  assert.match(sw43,/frifas-v47/,'SW v45 com logo novo');
  assert.match(sw43,/icon-maskable\.svg/,'maskable no cache do app');
}
console.log('v43 logo/app regressions ok');

// v45: animacao de abertura removida a pedido do Cesar (logo/app do v43 ficam)
{
  const home45=fs.readFileSync('index.html','utf8');
  assert.ok(!home45.includes('class="abertura"'),'sem tela de abertura na home');
  assert.ok(!home45.includes('frifas-abertura-v1'),'sem sessionStorage da abertura');
  assert.ok(!home45.includes('Bem-vindo ao FRIFAS Brasil'),'sem frase de boas-vindas da abertura');
  assert.ok(!/\.abertura\{/.test(home45),'sem CSS da abertura');
  const sw45=fs.readFileSync('sw.js','utf8');
  assert.match(sw45,/frifas-v47/,'SW v45 sem abertura');
}
console.log('v45 sem-abertura regressions ok');

// v46: auditoria 9 itens (ItemList, campeonato fora, selos, categoria, contato, encerrado, datas)
{
  const home46=fs.readFileSync('index.html','utf8');
  const positions=[...home46.matchAll(/"position":(\d+)/g)].map(m=>Number(m[1]));
  assert.deepEqual(positions,[1,2,3,4,5,6,7,8,9,10,11,12,13],'ItemList posicoes sequenciais');
  assert.ok(home46.includes('codiguin-free-fire-como-resgatar-recompensas-gratis.html'),'ItemList com codiguin');
  const sitemap46=fs.readFileSync('sitemap.xml','utf8');
  const feed46=fs.readFileSync('feed.xml','utf8');
  for (const slug46 of ['storm-arena-ffws','ffws-global-finals','fluxo-w7m']) {
    assert.ok(!sitemap46.includes(slug46),'sitemap sem campeonato '+slug46);
    assert.ok(!feed46.includes(slug46),'feed sem campeonato '+slug46);
  }
  for (const f46 of ['storm-arena-ffws-novembro-2026.html','ffws-global-finals-2026-bangkok-novembro.html','fluxo-w7m-campeao-ffws-brasil-2026-split-2.html']) {
    assert.match(fs.readFileSync(f46,'utf8'),/name="robots" content="noindex,follow"/,f46+' noindex');
  }
  const noticias46=fs.readFileSync('noticias.html','utf8');
  assert.match(noticias46,/data-category="geral" href="codiguin-/,'codiguin em Geral');
  assert.ok(!noticias46.includes('Novidades do jogo'),'sem etiqueta dupla antiga');
  const contato46=fs.readFileSync('contato.html','utf8');
  assert.match(contato46,/href="https:\/\/www\.instagram\.com\/sants7\.x\/"/,'instagram clicavel');
  assert.ok(!contato46.includes('equipe editorial'),'sem equipe inventada no contato');
  const sobre46=fs.readFileSync('sobre.html','utf8');
  assert.ok(sobre46.includes('Loja e passe e Geral'),'sobre cita todas as categorias');
  const kelly46=fs.readFileSync('live-kelly-free-fire-drops-estilhacos-dezembro-2026.html','utf8');
  assert.ok(kelly46.includes('Encerrado:</strong> o prazo desta matéria já passou'),'aviso encerrado live Kelly');
  assert.ok(!kelly46.includes('Equipe FRIFAS'),'sem assinatura de equipe');
  const sw46=fs.readFileSync('sw.js','utf8');
  assert.match(sw46,/frifas-v47/,'SW v46');
}
console.log('v46 auditoria9 regressions ok');

// v47: visualizacao (urgencia, compartilhar topo/home, titulos clicaveis, links internos)
{
  const home47=fs.readFileSync('index.html','utf8');
  assert.match(home47,/deadlineChip[^<]*<\/span>|class="deadlineChip">Termina nesta madrugada/,'chip de urgencia na manchete');
  assert.match(home47,/homeShareWhats" href="https:\/\/wa\.me\//,'compartilhar WhatsApp na home');
  assert.match(home47,/deadlineSoon/,'prazo de hoje destacado');
  const js47=fs.readFileSync('script.js','utf8');
  assert.match(js47,/frifasShareTop/,'compartilhar no topo da materia');
  assert.match(js47,/shareTopWhats/,'botao WhatsApp no topo');
  const css47=fs.readFileSync('site-design.css','utf8');
  assert.match(css47,/\.shareTop\{/,'css shareTop');
  assert.match(css47,/\.deadlineChip\{/,'css deadlineChip');
  const desafio47=fs.readFileSync('desafio-natalino-tickets-free-fire-dezembro-2026.html','utf8');
  assert.match(desafio47,/<title>Desafio Natalino no último dia: pegue os tickets grátis/,'titulo clicavel desafio');
  const cod47=fs.readFileSync('codiguin-free-fire-como-resgatar-recompensas-gratis.html','utf8');
  assert.match(cod47,/internalNext/,'link interno codiguin');
  const sw47=fs.readFileSync('sw.js','utf8');
  assert.match(sw47,/frifas-v47/,'SW v47');
  assert.doesNotMatch(home47,/frifas-abertura|Bem-vindo ao FRIFAS/,'sem animacao de abertura');
}
console.log('v47 visualizacao regressions ok');
