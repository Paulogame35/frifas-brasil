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
console.log('Mobile layout checks passed: responsive breakpoints, safe areas, sidebar and news pages.');
