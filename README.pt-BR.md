# Sohara Agent

Escritório 3D e quadro de tarefas para o ChatGPT. Abra um plano da conversa, veja o andamento de cada tarefa e explore os detalhes selecionando um cartão ou um personagem.

[English](README.md) · [Integração com o ChatGPT](docs/chatgpt.md) · [Monitoramento local](docs/claude-code-integration.md)
[Abrir a prévia privada em 3D](https://sohara-agent.astro777-4804.chatgpt.site) · [Abrir Plugins do ChatGPT](https://chatgpt.com/plugins)


## Testar no computador

Use Node.js 22.22.2 ou mais recente.

```bash
npm ci
npm run build:chatgpt
npm run start:chatgpt
```

Abra a [prévia local](http://127.0.0.1:8787/preview). Ela usa quatro tarefas fictícias identificadas como demonstração. O mesmo serviço fornece o MCP em `/mcp`.

## Usar no ChatGPT

Hospede o serviço com HTTPS e adicione o endereço do MCP como integração personalizada. O [guia de instalação](docs/chatgpt.md) tem as configurações e exemplos de pedidos para usar na conversa.

O quadro mostra até 12 tarefas, com resumo por status, progresso, responsável e detalhes. A lista pode ser usada em aparelhos sem WebGL. Para atualizar os dados, peça ao ChatGPT que reabra o quadro com o andamento atual. O painel recebe as informações dessa chamada e não tem acesso automático a outras conversas ou a agentes internos.

## Escritório no navegador

A cena original, os controles de câmera, o simulador, o histórico de atividades e o adaptador local para Claude Code continuam disponíveis. Para monitorar sessões locais, execute `npm run setup` e `npm start`. Para desenvolvimento, execute `npm run dev`. Veja o [guia do modo local](docs/installation.md).

O comando `npm run check` executa lint, checagem de tipos, testes e todos os builds.

## Créditos

Adaptação do [Agent Office 3D](https://github.com/vitormenoli/agent-office-3d), de Vitor Menoli. O projeto inclui a atribuição original e a [licença MIT](LICENSE).
