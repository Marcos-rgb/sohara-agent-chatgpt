# Sohara Agent

Escritório 3D e quadro de tarefas para o ChatGPT. Abra um plano da conversa, veja o andamento de cada tarefa e explore os detalhes selecionando um cartão ou um personagem.

[English](README.md) · [Integração com o ChatGPT](docs/chatgpt.md) · [Agentes no Codex e no VS Code](docs/chatgpt.md#usar-os-agentes-no-codex-ou-no-vs-code)
[Abrir a prévia privada em 3D](https://sohara-agent.astro777-4804.chatgpt.site) · [Abrir Plugins do ChatGPT](https://chatgpt.com/plugins)

## Usar o ChatGPT comum no Chrome

A extensão abre um escritório 3D com uma casinha para cada conversa que você abrir neste perfil do Chrome. Veja a [instalação e os estados das casinhas](docs/extensao-chrome.md).

## Usar no ChatGPT

Abra [Plugins do ChatGPT](https://chatgpt.com/plugins), selecione **Sohara Agent** e adicione o app a uma conversa com `@Sohara Agent`. Peça para abrir o escritório com as tarefas da conversa. A integração hospedada funciona sem instalação no computador. Veja o [guia de instalação](docs/chatgpt.md) para exemplos e hospedagem própria.

O quadro mostra até 12 tarefas, com resumo por status, progresso, responsável e detalhes. A lista pode ser usada em aparelhos sem WebGL. Para atualizar os dados, peça ao ChatGPT que reabra o quadro com o andamento atual. O painel recebe as informações dessa chamada e não tem acesso automático a outras conversas ou a agentes internos.

## Acompanhar agentes reais do Codex

Execute `npm ci` e `npm run live`, mantenha o terminal aberto e inicie uma sessão do Codex na pasta do repositório. O [guia do escritório ao vivo](docs/chatgpt.md#acompanhar-o-codex-em-tempo-real) mostra como ativar os hooks e ver os subagentes.

## Testar no computador

Use Node.js 22.22.2 ou mais recente.

```bash
npm ci
npm run setup
npm start
```

Abra a [prévia local](http://127.0.0.1:8787/preview). Ela usa quatro tarefas fictícias identificadas como demonstração. O mesmo serviço fornece o MCP em `/mcp`.

O comando `npm run check` executa lint, checagem de tipos, testes e todos os builds.

## Créditos

Adaptação do [Agent Office 3D](https://github.com/vitormenoli/agent-office-3d), de Vitor Menoli. O projeto inclui a atribuição original e a [licença MIT](LICENSE).
