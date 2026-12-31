import json
"""Check local navigation, media and executable JavaScript without contacting accounts."""
from pathlib import Path
from urllib.parse import urlsplit,unquote
from bs4 import BeautifulSoup
import subprocess,tempfile
ROOT=Path(__file__).resolve().parents[1]
# Test fixtures and installed dependencies are not public site pages.
def is_public_file(path):
 return 'node_modules' not in path.relative_to(ROOT).parts and 'tests' not in path.relative_to(ROOT).parts
public_html=[path for path in ROOT.rglob('*.html') if is_public_file(path)]
errors=[];scripts=0;links=0
for path in public_html:
 soup=BeautifulSoup(path.read_text(),'html.parser')
 for node in soup.select('[href],[src]'):
  value=node.get('href') or node.get('src');url=urlsplit(value)
  if url.scheme or url.netloc or not url.path:continue
  raw_path=unquote(url.path);target=(ROOT/raw_path.lstrip('/')) if raw_path.startswith('/') else (path.parent/raw_path);links+=1
  if not target.exists():errors.append(f'{path.name}: missing {value}')
 for node in soup.select('script:not([src])'):
  if node.get('type') not in [None,'module','text/javascript']:continue
  with tempfile.NamedTemporaryFile(suffix='.mjs') as f:
   f.write(node.get_text().encode());f.flush();result=subprocess.run(['node','--check',f.name],capture_output=True,text=True)
   if result.returncode:errors.append(path.name+': '+result.stderr)
  scripts+=1
 related=soup.select('.relatedGrid a')
 if any(a['href']==path.name for a in related):errors.append(path.name+': related self-link')
for path in (item for item in ROOT.rglob('*.js') if 'node_modules' not in item.relative_to(ROOT).parts):
 result=subprocess.run(['node','--check',str(path)],capture_output=True,text=True)
 if result.returncode:errors.append(path.name+': '+result.stderr)

# Validate the published sitemap against real, indexable local HTML pages.
sitemap_path=ROOT/'sitemap.xml'
if not sitemap_path.exists():
 errors.append('sitemap.xml: missing')
else:
 sitemap=BeautifulSoup(sitemap_path.read_text(),'html.parser')
 locations=[tag.get_text(strip=True) for tag in sitemap.find_all('loc')]
 if len(locations)!=len(set(locations)):errors.append('sitemap.xml: duplicate URLs')
 for entry in sitemap.find_all('url'):
  loc=entry.find('loc')
  if not loc:errors.append('sitemap.xml: URL entry without loc');continue
  url=urlsplit(loc.get_text(strip=True))
  raw_path=unquote(url.path)
  target=ROOT/(raw_path.lstrip('/') or 'index.html')
  if not target.is_file():errors.append(f'sitemap.xml: missing target {raw_path}')
  elif target.suffix.lower()=='.html':
   page=BeautifulSoup(target.read_text(),'html.parser')
   if page.find('meta',attrs={'name':'robots','content':lambda value:value and 'noindex' in value.lower()}):
    errors.append(f'sitemap.xml: noindex page listed: {raw_path}')
   if not page.title or not page.title.get_text(strip=True):errors.append(f'{raw_path}: missing title')
   if not page.find('meta',attrs={'name':'description'}):errors.append(f'{raw_path}: missing meta description')
   canonical=page.find('link',attrs={'rel':lambda value:value and 'canonical' in value})
   if not canonical or canonical.get('href')!=loc.get_text(strip=True):
    errors.append(f'{raw_path}: canonical does not match sitemap URL')
# Ensure editorial images are hosted by the site, not hotlinked from other domains.
for path in public_html:
 soup=BeautifulSoup(path.read_text(),'html.parser')
 for anchor in soup.find_all('a',href=True):
  url=urlsplit(anchor['href'])
  if url.scheme in ('http','https') and url.netloc.lower() not in ('frifasbrasil.com.br','www.frifasbrasil.com.br','paulogame35.github.io','www.instagram.com','api.whatsapp.com','www.youtube.com','www.youtube-nocookie.com','adssettings.google.com'):
   errors.append(f'{path.name}: external clickable link {anchor["href"]}')
 for img in soup.find_all('img',src=True):
  url=urlsplit(img['src'])
  if url.scheme in ('http','https') and url.netloc.lower() not in ('frifasbrasil.com.br','www.frifasbrasil.com.br'):
   errors.append(f'{path.name}: external image source {img["src"]}')

# 2026-12-27: Cesar pediu as matérias mais pesquisadas no site; a matéria nova de
# codiguin (codiguin-free-fire-como-resgatar-recompensas-gratis.html, categoria
# eventos) é conteúdo editorial atual e permitido. A seção aposentada continua
# proibida: codigos.html só redireciona (noindex) e o artigo antigo não volta.
# Ensure the retired Codiguins section is removed; the old route only redirects and is noindex.
if (ROOT/'codiguins-free-fire-outubro-2026.html').exists():
 errors.append('codiguins-free-fire-outubro-2026.html: retired article still exists')
legacy=ROOT/'codigos.html'
if not legacy.exists():errors.append('codigos.html: compatibility redirect missing')
else:
 legacy_soup=BeautifulSoup(legacy.read_text(),'html.parser')
 robots=legacy_soup.find('meta',attrs={'name':'robots'})
 if not robots or 'noindex' not in robots.get('content','').lower():errors.append('codigos.html: compatibility route must be noindex')
 if legacy_soup.find('a',href=lambda value:value and value in ('codigos.html','codiguins-free-fire-outubro-2026.html')):errors.append('codigos.html: self/retired link remains')
 if 'http-equiv="refresh"' not in legacy.read_text().lower():errors.append('codigos.html: compatibility redirect missing refresh')
for retired in ('codigos.html','codiguins-free-fire-outubro-2026.html'):
 if retired in (ROOT/'sitemap.xml').read_text():errors.append(f'sitemap.xml: retired URL remains: {retired}')
for page in ('index.html','noticias.html','free-fire-controle-parental-13-outubro-2026.html'):
 soup=BeautifulSoup((ROOT/page).read_text(),'html.parser')
 for nav in soup.find_all('nav'):nav.decompose()
 if soup.find('a',href=lambda value:value and value in ('codigos.html','codiguins-free-fire-outubro-2026.html')):
  errors.append(f'{page}: retired Codiguins content link remains')
if "'codigos.html','Codiguins'" in (ROOT/'script.js').read_text():
 errors.append('script.js: Codiguins remains in global navigation')

# Validate that every public page uses the same cache-busted navigation runtime.
global_script=(ROOT/'script.js').read_text()
sidebar_css=(ROOT/'app-sidebar.css').read_text()
# app-sidebar.js was removed in the 2026-12-09 cleanup: the sidebar is built only by script.js.
if (ROOT/'app-sidebar.js').exists():
 errors.append('app-sidebar.js: compatibility shim was removed and must stay removed')
if global_script.count('function initUnifiedSidebar')!=1:
 errors.append('script.js: expected exactly one unified sidebar initializer')
if 'cloneNode(true)' in global_script or 'function initAppSidebar' in global_script:
 errors.append('script.js: legacy duplicate menu implementation remains')
if 'window.__FRIFAS_SIDEBAR_READY__=true' not in global_script:
 errors.append('script.js: unified sidebar readiness flag missing')
if 'siteSearch' in global_script or 'homeNewsSearch' in (ROOT/'index.html').read_text() or 'newsSearch' in (ROOT/'noticias.html').read_text():
 errors.append('search feature was removed on 2026-12-16 and must stay removed')
if "new URL('/index.html',location.origin)" not in global_script:
 errors.append('script.js: related-news fetch must use the domain root')

if 'body.appSidebarOpen .appSidebar' not in sidebar_css or '@media(max-width:760px)' not in sidebar_css:
 errors.append('app-sidebar.css: responsive open-state rules missing')
for page in ROOT.rglob('*.html'):
 soup=BeautifulSoup(page.read_text(),'html.parser')
 if soup.select_one('.siteHeader'):
  sources=[tag.get('src','') for tag in soup.find_all('script') if tag.get('src')]
  shared=[src for src in sources if 'script.js' in urlsplit(src).path]
  if not shared:
   errors.append(f'{page.relative_to(ROOT)}: shared header has no global script.js')
  elif len(shared)!=1:
   errors.append(f'{page.relative_to(ROOT)}: shared header loads script.js more than once')
  elif not any('20261231-v54' in src for src in shared):
   errors.append(f'{page.relative_to(ROOT)}: stale global navigation cache key')

manifest=json.loads((ROOT/'site.webmanifest').read_text())
for icon in manifest.get('icons',[]):
 if not (ROOT/icon['src']).exists():errors.append(f"site.webmanifest: icon missing {icon['src']}")
if not (ROOT/'sw.js').exists() or 'serviceWorker' not in global_script:
 errors.append('PWA: sw.js or service worker registration missing')
print(f'{links} local references; {scripts} inline scripts checked')
for error in errors:print(error)
raise SystemExit(bool(errors))
