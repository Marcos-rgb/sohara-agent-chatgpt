# Sohara Agent no ChatGPT

O Sohara Agent é um app MCP que renderiza um quadro de tarefas junto à conversa. Cada tarefa pode ter responsável, status e uma descrição curta. As informações recebidas aparecem tanto na lista quanto no escritório 3D.

## Executar e testar

A versão hospedada funciona diretamente no ChatGPT. Para testar a prévia no seu computador, use Node.js 22.22.2 ou mais recente e rode:

```powershell
npm ci
npm run setup
npm start
```

- **Prévia independente** em [127.0.0.1:8787/preview](http://127.0.0.1:8787/preview), com dados fictícios.
- **MCP Inspector** com `npx @modelcontextprotocol/inspector`. Selecione Streamable HTTP, conecte a `http://127.0.0.1:8787/mcp` e chame `show_sohara_office`.
- **Saúde do serviço** em `/health`.

## Abrir a versão hospedada

No ChatGPT, abra **Plugins → Pessoais → Criados por você**, selecione **Sohara Agent** e instale ou conecte se aparecer essa opção. Em uma conversa, digite `@Sohara Agent` e peça para abrir o quadro com as tarefas da conversa.

## Acompanhar o Codex em tempo real

Atualize o repositório e inicie o escritório local:

```powershell
git pull
npm ci
npm run live
```

Abra [Escritório ao vivo](http://127.0.0.1:4317/#/office) e mantenha o terminal aberto. Abra uma nova sessão da extensão **Codex** na pasta `sohara-agent-chatgpt`. Confie no projeto e revise os hooks do Sohara quando o Codex pedir. Na interface de terminal do Codex, use `/hooks` para revisar os hooks do projeto.

Envie uma tarefa no Codex, como “Peça ao planejador e ao revisor para analisar este repositório e me diga o que encontraram, sem editar arquivos”. A sessão e os subagentes aparecem no escritório conforme o Codex emite os eventos. Os hooks deste repositório enviam somente nomes e estados de sessão, subagente, ferramenta e projeto ao servidor local.

O ChatGPT Work continua exibindo o quadro de tarefas quando você chama o app. A atualização automática é fornecida pelos hooks do Codex local.

[Documentação dos hooks do Codex](https://learn.chatgpt.com/docs/hooks)

## Usar os agentes no Codex ou no VS Code

Abra a raiz do repositório no VS Code ou no Codex. No VS Code, use o painel da extensão **Codex**. Os agentes do projeto ficam em `.codex/agents/`, com um arquivo TOML por perfil.

| Agente | Função |
| --- | --- |
| `planejador` | Examina o projeto e propõe o plano. |
| `executor` | Implementa a tarefa e verifica o resultado. |
| `revisor` | Revisa as alterações e aponta problemas. |

Envie ao Codex um pedido explícito, por exemplo:

> Use os subagentes deste projeto. Peça ao planejador para analisar a tarefa, ao executor para implementar o plano e ao revisor para conferir o resultado. Ao terminar, se o Sohara Agent estiver disponível, chame a ferramenta `show_sohara_office` com o status confirmado de cada tarefa.
>
> Tarefa: [descreva o que quer que seja feito].

Se o Sohara Agent estiver disponível em **Plugins** no Codex, use a integração existente. Se precisar configurar o servidor pela extensão, abra **Configurações → MCP servers → Add server**, selecione **Streamable HTTP** e informe `https://sohara-agent.astro777-4804.chatgpt.site/mcp`. Autentique com a conta que tem acesso ao site, caso solicitado, e reinicie a extensão.

O Codex executa os subagentes. O escritório recebe um quadro com os estados enviados pelo Codex quando a ferramenta é chamada. Para ver a cena 3D dentro de uma conversa, use o Sohara Agent no ChatGPT Work.

[Documentação de subagentes do Codex](https://learn.chatgpt.com/docs/agent-configuration/subagents) · [Configuração MCP no Codex](https://learn.chatgpt.com/docs/extend/mcp)

## Hospedar em outro ambiente

1. Hospede o serviço MCP em uma plataforma que execute Node.js e forneça um endereço HTTPS. A compilação inclui `dist-chatgpt/chat-office.html` e `chatgpt/server.mjs`.
2. Configure `SOHARA_PUBLIC_HOST` com o nome exato do domínio, sem protocolo, porta ou caminho. Use `SOHARA_BIND=0.0.0.0` se a plataforma de hospedagem exigir acesso externo ao processo. O serviço escuta na porta de `PORT` ou em `8787`.
3. Adicione o endereço `https://seu-dominio/mcp` na área de integrações MCP personalizadas do ChatGPT. Em contas gerenciadas, a disponibilidade depende das permissões do workspace.
4. Em uma conversa, selecione **Sohara Agent** e peça para abrir o quadro. Depois de mudar as ferramentas ou os metadados do MCP, atualize a conexão no ChatGPT.

[Documentação oficial para conectar um servidor MCP ao ChatGPT](https://developers.openai.com/plugins/build/app-quickstart)

## Exemplos de uso

> Monte um quadro do lançamento com as tarefas que já combinamos. Abra no Sohara Agent e mostre o que ainda aguarda aprovação.

> A página de apresentação foi aprovada. Reabra o Sohara Agent com esse progresso.

O app recebe somente o plano enviado à ferramenta e não salva estado no servidor. Cada chamada produz um novo quadro com até 12 tarefas completas. A ferramenta é de leitura, sem credenciais, e o servidor não possui histórico compartilhado, acesso a arquivos, leitura de outras conversas ou conexão ao serviço local de monitoramento. O serviço local em `4317` tem configuração independente.

## Estados do quadro

| Estado | Quando usar |
| --- | --- |
| Planejada | O trabalho ainda não começou. |
| Em andamento | A execução já começou. |
| Aguardando | Existe uma dependência, decisão ou aprovação pendente. |
| Concluída | A conclusão foi confirmada na conversa. |
