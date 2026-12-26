# Gustavo Poester

Site portfolio de Gustavo Poester, artista visual brasileiro.

## Estrutura

- `index.html`: página inicial do site.
- `obras/`, `exposicoes/`, `bio/`, `prints/` e `velas/`: cada seção tem seu próprio `index.html`.
- `html/`: redirecionamentos para manter os links antigos.
- `css/`: estilos.
- `js/`: scripts.
- `data/`: catálogos em JSON/JS.
- `images/`: imagens, vídeos e favicon.

## Uso Local

Abra `index.html` no navegador.

## Publicação

Este projeto pode ser hospedado como site estático no GitHub Pages usando a raiz do repositório.

## Direitos

Todo o conteúdo visual, textos, imagens e vídeos pertencem a Gustavo Poester, salvo indicação em contrário.

## Analytics e painel administrativo

- O site público carrega o GA4 (`G-QTNCH4R693`) somente nos domínios de produção. A configuração nega armazenamento de cookies analíticos e publicitários e envia sinais limitados sem cookies. Não há banner. Isso não dispensa automaticamente as obrigações de privacidade e pode reduzir os dados apresentados pelo GA4.
- A página `/privacidade/` (link na bio, em PT/ES/EN) explica a medição e oferece a opção de desativá-la no navegador.
- `/admin/` é a página de relatórios. Não é rastreada e não aparece na navegação pública; o HTML é público, mas os relatórios exigem autorização válida da conta Google para a propriedade.
- Para conectar o painel, habilite a Google Analytics Data API em um projeto Google Cloud, configure a tela de consentimento OAuth (usuário de teste, se aplicável) e crie um cliente OAuth 2.0 do tipo Web. Autorize a origem JavaScript `https://www.gustavopoester.com`. Informe o ID numérico da propriedade (não o ID do fluxo) e o ID do cliente OAuth na tela do painel. Somente esses identificadores públicos são lembrados pelo navegador; o token de acesso fica em memória. Não use segredo do cliente ou uma chave de serviço no repositório.
- O painel consulta a API com o escopo de leitura `https://www.googleapis.com/auth/analytics.readonly`. Ao sair ou recarregar a página, será necessário conectar novamente.
- Eventos personalizados: `view_work` (parâmetros `work_title`, `work_id`), `contact_click` (parâmetro `contact_channel`) e `portfolio_download` (parâmetro `language`). Para que as tabelas de obras e contatos funcionem, registre `work_title` e `contact_channel` como dimensões personalizadas com escopo de evento em Administrador → Exibição de dados → Definições personalizadas no GA4. O GA4 pode levar tempo para processar os eventos e começar a exibir as dimensões.
- Sem cookies analíticos, alguns relatórios de usuários/sessões/origens podem não ter dados ou apresentar dados parciais. O painel não estima nem fabrica números ausentes.
