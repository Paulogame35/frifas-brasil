const assert = require('node:assert/strict');
const fs = require('node:fs');

const mobile = fs.readFileSync('mobile-ux.css', 'utf8');
const sidebar = fs.readFileSync('app-sidebar.css', 'utf8');
const runtime = fs.readFileSync('script.js', 'utf8');

assert.match(runtime, /mobile-ux\.css/, 'shared navigation runtime must load the responsive stylesheet');
assert.match(runtime, /app-sidebar\.css/, 'shared navigation runtime must load the sidebar stylesheet');
assert.match(mobile, /@media\s*\(max-width:\s*760px\)/, 'mobile layout breakpoint must exist');
assert.match(mobile, /env\(safe-area-inset-bottom/, 'mobile layout must respect device safe areas');
assert.match(mobile, /font-size:\s*16px/, 'form controls must avoid mobile browser zoom on focus');
assert.match(mobile, /grid-template-columns:\s*minmax\(0,\s*1fr\)/, 'mobile content grids must collapse without horizontal overflow');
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
assert.match(sw, /frifas-v36/, 'service worker cache version must be bumped with the fix');
assert.match(sw, /isCode/, 'css/js must be network-first so old CSS never mixes with new HTML');
for (const page of ['index.html','noticias.html','loja-misteriosa-free-fire-furia-das-neves-dezembro-2026.html']) {
  const html = fs.readFileSync(page, 'utf8');
  assert.doesNotMatch(html, /capa-especial-frifas/, page + ' must not use the generic Especial cover');
  assert.match(html, /site-design\.css\?v=20261226-v36/, page + ' must load the v36 stylesheet');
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
    assert.ok(html.includes('virada-suprema-ruinas-da-alvorada'), page + ' urgent strip/footer must include the latest article');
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
  assert.match(nf, /virada-suprema-ruinas-da-alvorada/, '404 must link the latest article');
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
  assert.match(sw4, /frifas-v36/, 'service worker cache must be v33 with the header fix');
}

// Regressão 26/12/2026 (2): "Matéria anterior" (nav.prevNext) herdava
// position:absolute da regra global de nav e cobria selo/data/título.
{
  const fs5 = require('fs');
  const design5 = fs5.readFileSync('site-design.css', 'utf8');
  assert.match(design5, /nav\.prevNext\{\s*position:static!important/, 'prev/next nav must stay in flow at the end of the article');
  assert.match(design5, /nav\.prevNext\{[^}]*top:auto!important/, 'prev/next nav must not pin to the top of the page');
  const sw5 = fs5.readFileSync('sw.js', 'utf8');
  assert.match(sw5, /frifas-v36/, 'service worker cache must be v33');
}

// Regressão 26/12/2026 (3): home visivelmente nova (v31) — manchete do dia,
// atalhos de categoria e destaques numerados não podem sumir.
{
  const fs6 = require('fs');
  const home6 = fs6.readFileSync('index.html', 'utf8');
  assert.match(home6, /homeLeadBadge/, 'lead story must carry the materia-do-dia badge');
  assert.match(home6, /megaChips/, 'home must show category shortcuts');
  assert.match(home6, /noticias\.html#categoria=loja-passe/, 'category shortcuts must link to filtered news');
  assert.match(home6, /homeReadBtn/, 'lead story must show a read button');
  const design6 = fs6.readFileSync('site-design.css', 'utf8');
  assert.match(design6, /counter\(sideRank\)/, 'side highlights must be numbered');
  assert.match(design6, /\.portalCard\{[^}]*border-top:4px solid var\(--accent\)/, 'cards must keep the orange top bar');
  const sw6 = fs6.readFileSync('sw.js', 'utf8');
  assert.match(sw6, /frifas-v36/, 'service worker cache must be v33');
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
  assert.match(sw8, /frifas-v36/, 'service worker cache must be v33 with the desktop fix');
}

// Novidades v34: prazos na home, salvos locais, fonte ajustável, topo.
{
  const home2=fs.readFileSync('index.html','utf8');
  assert.match(home2,/Fique de olho nos prazos/,'home must show deadlines');
  assert.match(home2,/data-end="2027-01-07/,'Virada Suprema deadline card');
  const noticias=fs.readFileSync('noticias.html','utf8');
  assert.match(noticias,/data-saved-list/,'noticias must list saved articles');
  assert.match(runtime,/frifas-salvos/,'favorites must persist locally');
  assert.match(runtime,/frifas-fonte/,'font preference must persist locally');
  assert.match(runtime,/backTop/,'back-to-top must exist');
  assert.match(runtime,/Copiar link/,'copy link must exist');
}
// v36 novo visual home
const home35=fs.readFileSync('index.html','utf8');
assert.match(home35,/novoVisual/,'home must use novo visual layout');
assert.match(home35,/megaBrand/,'home must show giant brand masthead');
assert.match(home35,/Terminando em breve/,'home must show ending soon strip');
assert.match(home35,/megaChips/,'home must show big category chips');
const runtime36=fs.readFileSync('script.js','utf8');
assert.match(runtime36,/speechSynthesis/,'listen to article must exist');
assert.match(runtime36,/Ouvir a matéria/,'listen button label');
assert.match(runtime36,/articleToc/,'article index must exist');
assert.match(runtime36,/frifas-reactions/,'reactions must persist locally');
assert.match(home35,/catRowTrack/,'home must show category rows');
assert.match(home35,/Mais recentes/,'home must show recent editorial list');
assert.match(home35,/Fique de olho nos prazos/,'deadlines preserved');

assert.match(fs.readFileSync('site-design.css','utf8'),/nav\.prevNext\{display:grid!important;grid-template-columns:minmax\(0,1fr\) minmax\(0,1fr\)/,'prev/next must not overlap on desktop');
