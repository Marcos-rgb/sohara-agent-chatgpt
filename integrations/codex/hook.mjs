import { readConfig, effectivePort } from '../../scripts/lib/paths.mjs';
import { codexMetadata } from './metadata.mjs';

async function sendEvent() {
  if (process.env.AGENT_OFFICE_DISABLED === '1') return;
  const config = readConfig();
  if (!config) return;
  const ts = Date.now();
  let input = '';
  process.stdin.setEncoding('utf8');
  for await (const chunk of process.stdin) {
    input += chunk;
    if (input.length > 4 * 1024 * 1024) return;
  }
  const payload = codexMetadata(JSON.parse(input));
  if (!payload) return;
  const response = await fetch(`http://127.0.0.1:${effectivePort(config)}/api/events/codex`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-agent-office-token': config.token },
    body: JSON.stringify({ v: 1, source: 'hook', ts, payload }),
    signal: AbortSignal.timeout(700),
  });
  await response.body?.cancel();
}

try {
  await sendEvent();
} catch {
  // Telemetry failures leave the Codex task running.
}
