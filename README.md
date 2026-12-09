# Sohara Agent

A 3D office and interactive task board for ChatGPT. Open a conversation plan as a visual workspace, see what is planned or in progress, and inspect individual tasks by selecting a card or an avatar.

[Português (Brasil)](README.pt-BR.md) · [ChatGPT integration](docs/chatgpt.md) · [Local monitoring](docs/claude-code-integration.md)
[Open the private 3D preview](https://sohara-agent.astro777-4804.chatgpt.site) · [Open ChatGPT Plugins](https://chatgpt.com/plugins)


## Try the ChatGPT widget locally

Use Node.js 22.22.2 or later.

```bash
npm ci
npm run build:chatgpt
npm run start:chatgpt
```

Open [the local preview](http://127.0.0.1:8787/preview). It uses four sample tasks and is explicitly labeled as a demo. The same build serves the real MCP endpoint at `/mcp`.

## Use it in ChatGPT

Deploy the MCP service behind HTTPS and connect the endpoint as a custom app in ChatGPT. The [setup guide](docs/chatgpt.md) includes hosting variables, test instructions, and example prompts.

Each call shows up to 12 tasks from the supplied plan. It includes status counts, progress, task details, synchronized 3D selection, and a task list that works independently of WebGL. The board displays a snapshot supplied by ChatGPT and can be refreshed by asking ChatGPT to open it again with the latest status. It has no background access to internal runs or other conversations.

## Browser office

The original office, camera, activity feed, demo simulator, and local Claude Code adapter are available separately. For live local monitoring, run `npm run setup` and `npm start`. For development, run `npm run dev`. See the [local setup guide](docs/installation.md).

Run `npm run check` for linting, type checks, tests, and all build targets.

## Credits

Adapted from [Agent Office 3D](https://github.com/vitormenoli/agent-office-3d) by Vitor Menoli. The original attribution and [MIT license](LICENSE) are included.
