import path from 'node:path';

const identifier = /^[A-Za-z0-9_-]{1,128}$/;
const label = /^[A-Za-z0-9_.:-]{1,80}$/;

function matches(value, pattern) {
  return typeof value === 'string' && pattern.test(value) ? value : undefined;
}

export function codexMetadata(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const session_id = matches(raw.session_id, identifier);
  const hook_event_name = matches(raw.hook_event_name, label);
  if (!session_id || !hook_event_name) return null;
  const agent_id = matches(raw.agent_id, identifier);
  if (raw.agent_id != null && !agent_id) return null;
  if ((hook_event_name === 'SubagentStart' || hook_event_name === 'SubagentStop') && !agent_id) return null;
  const project = typeof raw.cwd === 'string' ? path.posix.basename(raw.cwd.replaceAll('\\', '/')) : raw.project_name;
  return {
    session_id,
    hook_event_name,
    agent_id,
    agent_type: matches(raw.agent_type, label),
    tool_name: matches(raw.tool_name, label),
    tool_use_id: matches(raw.tool_use_id, identifier),
    project_name: matches(project, label),
    model: matches(raw.model, label),
  };
}
