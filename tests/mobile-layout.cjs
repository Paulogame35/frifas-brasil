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
assert.match(sw, /frifas-v26/, 'service worker cache version must be bumped with the fix');
assert.match(sw, /isCode/, 'css/js must be network-first so old CSS never mixes with new HTML');
for (const page of ['index.html','noticias.html','loja-misteriosa-free-fire-furia-das-neves-dezembro-2026.html']) {
  const html = fs.readFileSync(page, 'utf8');
  assert.doesNotMatch(html, /capa-especial-frifas/, page + ' must not use the generic Especial cover');
  assert.match(html, /site-design\.css\?v=20261225-v26/, page + ' must load the v26 stylesheet');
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
