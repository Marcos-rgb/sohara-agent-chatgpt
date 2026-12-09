# Casinhas do ChatGPT no Chrome

A extensão Sohara Agent acompanha as conversas que você abre no ChatGPT comum, no mesmo perfil do Chrome. O escritório 3D abre pelo ícone da extensão. Ele funciona sem Codex, servidores locais ou conta extra.

## Instalar no Chrome

1. Extraia o ZIP da extensão para uma pasta. O arquivo `manifest.json` deve estar diretamente dentro dela.
2. No Chrome, abra `chrome://extensions` e ative **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** e selecione a pasta extraída que contém `manifest.json`.
4. Recarregue a aba que já estava aberta em `chatgpt.com`. No menu de extensões do Chrome, clique em **Sohara Agent — Casas do ChatGPT** e depois em **Abrir escritório**. Você também pode abrir pelas **Opções da extensão**, na tela de detalhes.

Se estiver compilando pelo repositório, rode `npm ci` e `npm run build:extension`, depois selecione a pasta `dist-extension` no terceiro passo.

## Como as casinhas funcionam

- **Abrir ou iniciar uma conversa.** A casinha aparece quando o ChatGPT atribui um endereço à conversa, normalmente depois da primeira mensagem. Cada casinha recebe um número no escritório.
- **Pausa.** O personagem volta para casa após um minuto sem interação ou quando você fecha a aba. Quando você retoma a conversa, ele volta a sair.
- **Exclusão.** Com a lista lateral aberta, use o menu da conversa no próprio ChatGPT e confirme a exclusão. Quando a extensão verifica que o diálogo fechou e que o item sumiu da lista, remove a casinha. Uma conversa removida em outro navegador ou dispositivo não é detectada por essa extensão.
- **Ocultar.** Você pode retirar uma casinha pelo botão na lista do Sohara. Essa ação não exclui a conversa do ChatGPT. Ao reabrir a conversa, uma casinha será criada novamente.

A extensão guarda apenas o identificador da conversa, o número da casinha e horários de atividade no armazenamento local do Chrome. Ela observa a navegação, os sinais de atividade e os controles de exclusão. Mensagens, títulos, cookies e credenciais não são coletados. O projeto não envia dados ao servidor. O personagem representa a atividade da conversa no navegador.
