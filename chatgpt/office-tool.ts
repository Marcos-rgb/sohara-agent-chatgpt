import type { ChatOfficePlan } from '../shared/chat-office.ts';

export const officeResourceUri = 'ui://sohara/office.html';
export const officeToolName = 'show_sohara_office';
export const officeServer = { name: 'sohara-agent', title: 'Sohara Agent', version: '1.0.0' };

export const officeTool = {
  title: 'Abrir escritório Sohara Agent',
  description: 'Show a 3D task overview when the user asks to open Sohara, visualize a plan or review progress. Only send short task summaries and statuses supported by the current conversation. Use planned for unstarted tasks, waiting for tasks that need input, working for confirmed work in progress, and done only for confirmed completions. Each call renders a new complete snapshot. Never include secrets, raw messages or file contents.',
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  _meta: { ui: { resourceUri: officeResourceUri }, 'openai/outputTemplate': officeResourceUri },
};

export function officeResult(plan: ChatOfficePlan) {
  return {
    content: [{ type: 'text' as const, text: `${plan.title} · ${plan.tasks.length} tarefa(s) no quadro Sohara Agent.` }],
    structuredContent: plan,
  };
}

export const officeResource = {
  uri: officeResourceUri,
  name: 'Sohara Agent',
  mimeType: 'text/html;profile=mcp-app',
};

export function officeResourceResult(html: string) {
  return {
    contents: [{ ...officeResource, text: html,
      _meta: { ui: { prefersBorder: true, csp: { connectDomains: [], resourceDomains: [] } } } }],
  };
}
