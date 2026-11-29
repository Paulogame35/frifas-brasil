const assert = require('node:assert/strict');
const fs = require('node:fs');

const home = fs.readFileSync('index.html', 'utf8');
const news = fs.readFileSync('noticias.html', 'utf8');
const events = fs.readFileSync('eventos.html', 'utf8');
const sitemap = fs.readFileSync('sitemap.xml', 'utf8');

assert.equal(fs.existsSync('halloween.html'), false, 'expired seasonal landing page must stay removed');
for (const [name, page] of [['homepage', home], ['news', news], ['events', events]]) {
  assert.doesNotMatch(page, /halloween\\.html/i, name + ' must not link to the retired seasonal landing page');
}
assert.doesNotMatch(sitemap, /https:\\/\\/frifasbrasil\\.com\\.br\\/halloween\\.html/i, 'retired seasonal landing page must stay out of the sitemap');
assert.ok(fs.existsSync('evento-o-oculto-free-fire-outubro-2026.html'), 'historical event article remains available');
console.log('Retired Halloween route and sitemap checks passed.');
