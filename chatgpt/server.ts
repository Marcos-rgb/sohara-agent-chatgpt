import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { registerAppResource, registerAppTool } from '@modelcontextprotocol/ext-apps/server';
import { chatOfficeInput, type ChatOfficePlan } from '../shared/chat-office.ts';

import { officeResourceResult, officeResourceUri, officeResult, officeServer, officeTool, officeToolName } from './office-tool.ts';

const widget = readFileSync(new URL('../dist-chatgpt/chat-office.html', import.meta.url), 'utf8');
const localHosts = ['localhost', '127.0.0.1', '[::1]'];
const publicHost = process.env.SOHARA_PUBLIC_HOST;
const hostname = process.env.SOHARA_BIND ?? '127.0.0.1';
const port = Number(process.env.PORT ?? 8787);

function createMcpServer() {
  const server = new McpServer(officeServer);
  registerAppResource(server, officeServer.title, officeResourceUri, {}, async () => officeResourceResult(widget));
  registerAppTool(server, officeToolName, {
    ...officeTool,
    inputSchema: chatOfficeInput.shape,
    outputSchema: chatOfficeInput.shape,
  }, (plan: ChatOfficePlan) => officeResult(plan));
  return server;
}

createServer(async (req, res) => {
  const host = req.headers.host?.replace(/:\d+$/, '');
  if (req.headers.origin || !host || (!localHosts.includes(host) && host !== publicHost)) {
    res.writeHead(403).end();
    return;
  }
  if (req.url === '/preview' && req.method === 'GET' && localHosts.includes(host)) {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(widget);
    return;
  }
  if (req.url === '/health' && req.method === 'GET') {
    res.writeHead(200, { 'content-type': 'application/json' }).end('{"status":"ok"}');
    return;
  }
  if (req.url !== '/mcp') {
    res.writeHead(404).end();
    return;
  }
  if (req.method !== 'POST') {
    res.writeHead(405, { Allow: 'POST' }).end();
    return;
  }

  const server = createMcpServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  res.once('close', () => { void server.close(); });

  try {
    await server.connect(transport);
    await transport.handleRequest(req, res);
  } catch {
    if (!res.headersSent) res.writeHead(500);
    if (!res.writableEnded) res.end();
  }
}).listen(port, hostname, () => {
  console.log(`Sohara Agent · prévia local em http://${hostname}:${port}/preview`);
  console.log(`Servidor MCP · http://${hostname}:${port}/mcp`);
});
