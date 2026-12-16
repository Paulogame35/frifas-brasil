const assert = require('node:assert/strict');
const fs = require('node:fs');

const home = fs.readFileSync('index.html', 'utf8');
const news = fs.readFileSync('noticias.html', 'utf8');
const runtime = fs.readFileSync('script.js', 'utf8');
const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
const daybreak = fs.readFileSync('free-fire-daybreak-anime-ccxp26-dezembro-2026.html', 'utf8');
const ben10 = fs.readFileSync('free-fire-ben-10-colaboracao-dezembro-2026.html', 'utf8');
const ob56 = fs.readFileSync('free-fire-ob56-notas-atualizacao-dezembro-2026.html', 'utf8');
const newYear = fs.readFileSync('free-fire-fim-de-ano-frifas-nova-alvorada-dezembro-2026.html', 'utf8');

assert.match(runtime, /const standardNavItems=\[[\s\S]*?\['\/noticias\.html','Notícias',''\]/, 'global navigation must retain the news route');
const navBlock = runtime.match(/const standardNavItems=\[([\s\S]*?)\];/)?.[1] || '';
assert.doesNotMatch(navBlock, /eventos|campeonatos|guias|comunidade|premium|login|perfil/i, 'retired areas must not appear in global navigation');
assert.doesNotMatch(home, /data-home-filter="(?:eventos|campeonatos|guias)"/, 'homepage filters must focus on news categories');
assert.match(home, /href="free-fire-daybreak-anime-ccxp26-dezembro-2026\.html"/, 'homepage must feature the updated Daybreak news');
assert.match(home, /href="free-fire-ben-10-colaboracao-dezembro-2026\.html"/, 'homepage must feature the Ben 10 collaboration news');
assert.match(news, /href="free-fire-ben-10-colaboracao-dezembro-2026\.html"/, 'news catalogue must include Ben 10');
assert.match(home, /href="free-fire-ob56-notas-atualizacao-dezembro-2026\.html"/, 'homepage must feature the OB56 update');
assert.match(home, /href="free-fire-fim-de-ano-frifas-nova-alvorada-dezembro-2026\.html"/, 'homepage must feature the year-end game update');
assert.match(news, /href="free-fire-ob56-notas-atualizacao-dezembro-2026\.html"/, 'news catalogue must include OB56');
assert.match(news, /href="free-fire-fim-de-ano-frifas-nova-alvorada-dezembro-2026\.html"/, 'news catalogue must include the year-end update');
assert.doesNotMatch(news, /newsAgenda|Eventos e previsões|Campeonatos|data-category="eventos"/i, 'catalogue must contain only game-news categories and no retired agenda section');
assert.match(ob56, /Notas da Atualização OB56/, 'OB56 article must cite the official patch notes');
assert.match(newYear, /16 de dezembro de 2026 e 5 de janeiro de 2027/, 'year-end article must reflect the official availability window');
assert.doesNotMatch(news, /data-category="(?:eventos|campeonatos)"/, 'news catalogue must not include event or championship categories');
assert.match(daybreak, /estreia global gratuita no YouTube em abril de 2027/i, 'Daybreak article must reflect the latest official announcement');
assert.match(daybreak, /Kana Ichinose[\s\S]*Erika Menezes/, 'Daybreak article must include the disclosed Japanese and Brazilian voice cast');
assert.match(ben10, /disponível até 29 de dezembro de 2026/, 'Ben 10 article must reflect the official availability window');
// Retired areas keep only a redirect stub to noticias.html (noindex), so old
// external links keep working instead of 404ing. They must not reappear in
// the sitemap or in the navigation.
for (const path of ['eventos.html','campeonatos.html','guias.html','comunidade.html','premium.html','login.html','cadastro.html','perfil.html','guia-seguranca-conta.html','guia-sensibilidade.html']) {
  const page = fs.readFileSync(path, 'utf8');
  assert.match(page, /name="robots" content="noindex,follow"/, path + ' must be excluded from indexing');
  assert.match(page, /http-equiv="refresh" content="0;url=noticias.html"/, path + ' must redirect to the news portal');
  assert.doesNotMatch(sitemap, new RegExp(path.replace('.', '\\.') + '<\\/loc>'), path + ' must not remain in the sitemap');
}
// moderacao.html and redefinir-senha.html were removed in the 2026-12-09 cleanup
// and must stay removed.
for (const path of ['moderacao.html','redefinir-senha.html']) {
  assert.equal(fs.existsSync(path), false, path + ' was removed in the cleanup and must stay removed');
  assert.doesNotMatch(sitemap, new RegExp(path.replace('.', '\\.') + '<\\/loc>'), path + ' must not remain in the sitemap');
}
assert.match(sitemap, /free-fire-ben-10-colaboracao-dezembro-2026\.html/, 'new Ben 10 report must be discoverable in the sitemap');
assert.match(sitemap, /free-fire-daybreak-anime-ccxp26-dezembro-2026\.html/, 'updated Daybreak report must remain discoverable');
assert.match(sitemap, /free-fire-ob56-notas-atualizacao-dezembro-2026\.html/, 'OB56 article must be discoverable');
assert.match(sitemap, /free-fire-fim-de-ano-frifas-nova-alvorada-dezembro-2026\.html/, 'year-end article must be discoverable');
assert.match(home, /FRIFAS BRASIL é um projeto independente/, 'homepage must retain independent-publisher identity');
const privacy = fs.readFileSync('privacidade.html', 'utf8');
const terms = fs.readFileSync('termos.html', 'utf8');
assert.match(privacy, /Última atualização: 16 de dezembro de 2026/, 'privacy policy must show its current review date');
assert.doesNotMatch(privacy, /exclusão da conta|funcionamento da conta/, 'privacy policy must not describe account features that the portal does not offer');
assert.match(privacy, /não oferece contas de usuário/, 'privacy policy must accurately describe the news-only portal');
assert.match(terms, /Última atualização: 16 de dezembro de 2026/, 'terms must show their current review date');
assert.match(ob56, /Muralha de Gel/, 'OB56 article must explain the new protective structure');
assert.match(ob56, /dois jogadores/, 'OB56 article must cover the two-player horse feature');
assert.match(ob56, /12 acúmulos/, 'OB56 article must state the confirmed Frey skill cap');
assert.match(newYear, /Ruínas da Alvorada[\s\S]*Gênese da Alvorada/, 'year-end article must identify the two featured legendary sets');
console.log('News-only portal regression checks passed: navigation, retired sections, latest verified stories and sitemap.');
