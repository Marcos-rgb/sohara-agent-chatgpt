import { describe, expect, it } from 'vitest';
import { createSiteApp } from '../chatgpt/site-mcp.ts';

const html = '<!doctype html><title>Sohara Agent</title>';
const app = createSiteApp(html);
const origin = 'https://sohara.example';
const call = (method: string, params?: object) => app.fetch(new Request(`${origin}/mcp`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
})).then((res) => res.json());

describe('hosted Sohara Agent MCP', () => {
  it('discovers the stateless server and supplies the registered widget', async () => {
    const discovery = await call('server/discover');
    expect(discovery.result.supportedVersions).toContain('2026-07-28');
    const tools = await call('tools/list');
    const [tool] = tools.result.tools;
    expect(tool.annotations.readOnlyHint).toBe(true);
    expect(tool.inputSchema.properties.tasks.maxItems).toBe(12);
    const uri = tool._meta.ui.resourceUri;
    const resource = await call('resources/read', { uri });
    expect(resource.result.contents[0]).toMatchObject({ uri, text: html, mimeType: 'text/html;profile=mcp-app' });
  });

  it('returns the supplied plan and rejects invalid data', async () => {
    const arguments_ = { title: 'Lançamento', tasks: [{ title: 'Revisão', status: 'waiting' }] };
    const name = 'show_sohara_office';
    const ok = await call('tools/call', { name, arguments: arguments_ });
    expect(ok.result.structuredContent).toEqual(arguments_);
    const invalid = await call('tools/call', { name, arguments: { ...arguments_, tasks: [{ title: 'Revisão', status: 'inventado' }] } });
    expect(invalid.result.isError).toBe(true);
    expect((await call('tools/call', { name: 'unknown' })).error.code).toBe(-32602);
  });

  it('serves the private preview and supports older MCP clients', async () => {
    expect(await (await app.fetch(new Request(origin))).text()).toBe(html);
    const result = await call('initialize', { protocolVersion: '2025-06-18' });
    expect(result.result.protocolVersion).toBe('2025-06-18');
    const response = await app.fetch(new Request(`${origin}/mcp`));
    expect(response.status).toBe(405);
  });
});
