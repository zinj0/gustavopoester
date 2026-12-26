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
- Para conectar o painel, habilite a Google Analytics Data API em um projeto Google Cloud, configure a tela de consentimento OAuth (usuário de teste, se aplicável) e crie um cliente OAuth 2.0 do tipo Web. Autorize as origens JavaScript `https://www.gustavopoester.com` e `https://gustavopoester.com`. Informe o ID numérico da propriedade (não o ID do fluxo) e o ID do cliente OAuth na tela do painel. Somente esses identificadores públicos são lembrados pelo navegador; o token de acesso fica em memória. Não use segredo do cliente ou uma chave de serviço no repositório.
- O painel consulta a API com o escopo de leitura `https://www.googleapis.com/auth/analytics.readonly`. Ao sair ou recarregar a página, será necessário conectar novamente.
- Relatórios: visualizações por dia, tempo ativo por visualização de página (tempo de engajamento dividido pelas visualizações), duração da sessão, engajamento, países, dispositivos e origens. O catálogo registra aberturas de obras, aplicações de filtros, contatos por canal e página, e cliques em PDFs (não confirma que o download terminou).
- Eventos personalizados: `view_work` (`work_title`, `work_id`), `contact_click` (`contact_channel`), `portfolio_download` e `pdf_download` (`language`, `file_name`, `file_extension`), `filter_apply` e `filter_remove` (`filter_option`), `filter_panel_open`, `shop_order_click` e `shop_product_inquiry` (`shop_item`). A loja também usa os eventos de comércio eletrônico `view_item_list`, `view_item`, `select_item`, `add_to_cart`, `remove_from_cart` e `begin_checkout`. Não registra vendas fictícias: encaminhar uma solicitação ao WhatsApp não confirma uma compra. Os eventos personalizados não incluem dados do formulário de entrega.
- Em Administrador → Exibição de dados → Definições personalizadas, registre quatro dimensões com escopo **Evento**: Obra (`work_title`), Canal de contato (`contact_channel`), Filtro (`filter_option`) e Produto consultado (`shop_item`). Após a publicação e o envio de novos eventos, aguarde o processamento do GA4 (em geral, 24–48 horas para as dimensões personalizadas).
- Sem cookies analíticos, alguns relatórios de usuários/sessões/origens podem não ter dados ou apresentar dados parciais. O painel não estima nem fabrica números ausentes.
