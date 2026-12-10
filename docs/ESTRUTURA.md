# Estrutura do projeto FRIFAS BRASIL

## Organização atual

O site é publicado como um projeto estático no GitHub Pages. Por compatibilidade, as páginas HTML e alguns arquivos CSS/JavaScript compartilhados permanecem na raiz: mover tudo de uma vez quebraria caminhos relativos usados por matérias antigas, imagens, links e módulos.

Desde dezembro de 2026 o portal é exclusivamente de notícias de Free Fire (navegação: Início, Notícias, Sobre, Contato). As antigas áreas de eventos, campeonatos, guias, comunidade, conta e premium foram aposentadas: as rotas restantes são stubs de redirect para `noticias.html` (noindex). Não reintroduzir essas áreas.

## Convenções para novas alterações

- `assets/img/`: imagens e artes locais do portal.
- `firebase/`: configuração e regras do Firebase/Firestore (infra legada do chat aposentado; ver nota abaixo).
- `tests/`: verificações automatizadas de links, mídia, JavaScript, interface, conteúdo editorial e layout responsivo do portal de notícias.
- `.github/workflows/`: validação e publicação contínua.
- `docs/`: documentação técnica e decisões de organização.
- CSS global: `style.css`, `home-polish.css`, `mobile-ux.css` e `app-sidebar.css`; `site-design.css` é carregada pelo runtime comum.
- JavaScript compartilhado: `script.js`; módulos de recursos específicos ficam em arquivos separados.

## Regras de manutenção

1. Não mover nem renomear páginas/recursos sem atualizar todos os links, canonicals, sitemap e testes na mesma alteração.
2. Não duplicar cabeçalho ou navegação; o menu comum é normalizado pelo `script.js`.
3. Não inserir estilos extensos em novas páginas; preferir as folhas globais ou uma folha específica de componente.
4. Toda página pública precisa de título, descrição, canonical correto, navegação funcional e layout responsivo.
5. Imagens editoriais devem ser locais, ter texto alternativo e dimensões declaradas quando possível.
6. As áreas aposentadas (conta, comunidade, moderação, campeonatos, eventos, guias e Premium) foram removidas na limpeza de 2026-12-09 por decisão explícita do responsável pelo portal; não recriar essas páginas nem seus testes sem uma nova decisão explícita. O widget de avaliação do portal também foi removido junto com as contas, pois dependia de login. Matérias antigas mantêm o cabeçalho de 4 links (Início, Notícias, Sobre, Contato) e não devem linkar para as rotas aposentadas.
7. Rodar os testes de links/mídia, JavaScript, editorial e responsividade antes de publicar: `node tests/editorial-regression.cjs`, `node tests/mobile-layout.cjs` e `python tests/check_site.py`.
8. A infra do Firebase (`firebase/`, workflows de regras do Firestore) é legada do chat aposentado e segue ativa apenas por compatibilidade; sua remoção é decisão separada e não faz parte de um passe de organização do portal de notícias.

## Camada visual v5

`site-design.css` concentra os ajustes transversais de tipografia, espaçamento, cartões, formulários, artigos, rodapé e responsividade. Ela é carregada pelo runtime comum com versão de cache própria para evitar que uma página fique com o estilo antigo após uma atualização.
