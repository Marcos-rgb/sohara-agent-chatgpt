import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, it } from 'vitest';
import { startServer } from '../server/app.ts';
import { makeTempDir } from './helpers/tmp.ts';
import { connectWs } from './helpers/ws.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const token = 'f'.repeat(48);

function runHook(dir: string, event: Record<string, string>): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join(root, 'integrations/codex/hook.mjs')], {
      env: { ...process.env, AGENT_OFFICE_HOME: dir, AGENT_OFFICE_PORT: '', AGENT_OFFICE_DISABLED: '0' },
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let output = '';
    child.stdout.on('data', (chunk) => { output += chunk; });
    child.stderr.on('data', (chunk) => { output += chunk; });
    child.once('error', reject);
    child.once('close', (code) => {
      if (code !== 0 || output) reject(new Error(output || `Hook exit: ${code}`));
      else resolve();
    });
    child.stdin.end(JSON.stringify(event));
  });
}

it('streams Codex session and actual subagent lifecycle events via the local office WebSocket', async () => {
  const temp = makeTempDir();
  const server = await startServer({ token, port: 0, staticDir: null, quiet: true });
  try {
    writeFileSync(path.join(temp.dir, 'config.json'), JSON.stringify({ token, port: server.port }));
    const client = await connectWs(`ws://127.0.0.1:${server.port}/ws`);
    try {
      const send = (hook_event_name: string, fields: Record<string, string> = {}) =>
        runHook(temp.dir, { hook_event_name, session_id: 'codex-test', cwd: 'C:\\Example\\Sohara', prompt: 'TEST_PROMPT_SENTINEL',
          transcript_path: 'TEST_TRANSCRIPT_SENTINEL', ...fields });
      await send('SessionStart');
      await send('UserPromptSubmit');
      const agent = { agent_id: 'review-1', agent_type: 'revisor' };
      await send('SubagentStart', agent);
      const working = await client.waitFor((m) => m.type === 'agent.upsert' && m.agent.agentId === 'review-1' && m.agent.state === 'working');
      expect(JSON.stringify(working)).toContain('revisor');
      await send('SubagentStop', agent);
      await client.waitFor((m) => m.type === 'agent.upsert' && m.agent.agentId === 'review-1' && m.agent.state === 'done');
      const main = server.engine.snapshot().agents.find((a) => a.kind === 'main');
      expect(main).toMatchObject({ provider: 'codex', name: 'Codex', projectName: 'Sohara' });
      expect(JSON.stringify(client.messages)).not.toMatch(/TEST_PROMPT_SENTINEL|TEST_TRANSCRIPT_SENTINEL|Example/);
    } finally {
      client.close();
    }
  } finally {
    await server.close();
    temp.cleanup();
  }
}, 10_000);
