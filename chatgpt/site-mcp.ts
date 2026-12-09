import { z } from 'zod';
import { chatOfficeInput } from '../shared/chat-office.ts';
import { officeResource, officeResourceResult, officeResult, officeServer, officeTool, officeToolName } from './office-tool.ts';

const modern = '2026-07-28';
const legacy = ['2025-11-25', '2025-06-18', '2025-03-26'];
const capabilities = { tools: {}, resources: {} };
const schema = z.toJSONSchema(chatOfficeInput);
const requestSchema = z.object({
  jsonrpc: z.literal('2.0'),
  id: z.union([z.string(), z.number()]).optional(),
  method: z.string(),
  params: z.record(z.string(), z.unknown()).optional(),
});

function rpcError(id: string | number | null, code: number, message: string) {
  return Response.json({ jsonrpc: '2.0', id, error: { code, message } });
}

export function createSiteApp(html: string) {
  return {
    async fetch(request: Request): Promise<Response> {
      const { pathname } = new URL(request.url);
      if (request.method === 'GET' && ['/', '/preview'].includes(pathname)) {
        return new Response(html, { headers: { 'content-type': 'text/html; charset=UTF-8' } });
      }
      if (request.method === 'GET' && pathname === '/health') return Response.json({ status: 'ok' });
      if (pathname !== '/mcp') return new Response(null, { status: 404 });
      if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });

      let incoming: unknown;
      try {
        incoming = await request.json();
      } catch {
        return rpcError(null, -32700, 'Parse error');
      }
      const parsed = requestSchema.safeParse(incoming);
      if (!parsed.success) return rpcError(null, -32600, 'Invalid request');
      const { id, method, params } = parsed.data;
      if (id === undefined) return new Response(null, { status: 202 });
      const ok = (result: object) => Response.json({ jsonrpc: '2.0', id, result });

      switch (method) {
        case 'server/discover':
          return ok({ supportedVersions: [modern], capabilities, serverInfo: officeServer });
        case 'initialize': {
          const requested = params?.protocolVersion;
          const protocolVersion = typeof requested === 'string' && legacy.includes(requested) ? requested : legacy[0];
          return ok({ protocolVersion, capabilities, serverInfo: officeServer });
        }
        case 'ping':
          return ok({});
        case 'tools/list':
          return ok({ tools: [{ name: officeToolName, ...officeTool, inputSchema: schema, outputSchema: schema }] });
        case 'tools/call': {
          if (params?.name !== officeToolName) return rpcError(id, -32602, 'Unknown tool');
          const plan = chatOfficeInput.safeParse(params.arguments);
          if (!plan.success) return ok({ isError: true, content: [{ type: 'text', text: 'Envie um plano válido com até 12 tarefas.' }] });
          return ok(officeResult(plan.data));
        }
        case 'resources/list':
          return ok({ resources: [officeResource] });
        case 'resources/templates/list':
          return ok({ resourceTemplates: [] });
        case 'resources/read':
          if (params?.uri !== officeResource.uri) return rpcError(id, -32002, 'Resource not found');
          return ok(officeResourceResult(html));
        default:
          return rpcError(id, -32601, 'Method not found');
      }
    },
  };
}
