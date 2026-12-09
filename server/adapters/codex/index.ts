import { codexMetadata } from '../../../integrations/codex/metadata.mjs';
import type { NormalizedEventKind } from '../../../shared/protocol.ts';
import type { ProviderAdapter } from '../types.ts';

const kinds = new Map<string, NormalizedEventKind>([
  ['SessionStart', 'session.start'],
  ['SessionEnd', 'session.end'],
  ['UserPromptSubmit', 'prompt.submit'],
  ['PreToolUse', 'tool.start'],
  ['PostToolUse', 'tool.end'],
  ['PermissionRequest', 'permission.request'],
  ['Stop', 'turn.stop'],
  ['Interrupt', 'turn.stop'],
  ['SubagentStart', 'subagent.start'],
  ['SubagentStop', 'subagent.stop'],
]);

const MAX_SKEW_MS = 24 * 60 * 60 * 1000;

export const codexAdapter: ProviderAdapter = {
  id: 'codex',
  displayName: 'OpenAI Codex',
  implemented: true,
  normalize(body, receivedAt) {
    if (!body || typeof body !== 'object' || !('v' in body) || body.v !== 1 ||
      !('source' in body) || body.source !== 'hook' || !('payload' in body)) return [];
    const data = codexMetadata(body.payload);
    if (!data) return [];
    const kind = kinds.get(data.hook_event_name);
    if (!kind) return [];
    const ts = 'ts' in body && typeof body.ts === 'number' &&
      Math.abs(body.ts - receivedAt) <= MAX_SKEW_MS ? body.ts : receivedAt;
    return [{
      provider: 'codex',
      kind,
      ts,
      sessionId: data.session_id,
      agentId: data.agent_id,
      agentType: data.agent_type,
      agentName: data.agent_id ? data.agent_type : 'Codex',
      agentRole: data.agent_id ? data.agent_type : 'Codex',
      projectName: data.project_name,
      toolName: data.tool_name,
      toolUseId: data.tool_use_id,
      model: data.model,
    }];
  },
};
