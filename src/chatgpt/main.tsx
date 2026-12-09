import { App } from '@modelcontextprotocol/ext-apps';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { chatOfficeInput, taskStates, type ChatOfficePlan } from '../../shared/chat-office.ts';
import { OfficeEngine } from '../../shared/engine.ts';
import type { NormalizedEventKind } from '../../shared/protocol.ts';
import OfficeCanvas from '../office/OfficeCanvas.tsx';
import { useOfficeStore } from '../state/store.ts';
import '../styles/index.css';
import './widget.css';

const statusText = {
  planned: 'Planejada',
  working: 'Em andamento',
  waiting: 'Aguardando',
  done: 'Concluída',
};
const lifecycle: Partial<Record<keyof typeof statusText, NormalizedEventKind>> = {
  working: 'prompt.submit',
  waiting: 'permission.request',
  done: 'turn.stop',
};

const standalone = window.parent === window;
const example: ChatOfficePlan = {
  title: 'Lançamento da presença digital',
  tasks: [
    { title: 'Definir pauta da primeira semana', owner: 'Estratégia', status: 'done', detail: 'Temas e formato aprovados.' },
    { title: 'Montar a página de apresentação', owner: 'Design', status: 'working', detail: 'Preparar versão responsiva.' },
    { title: 'Validar a identidade visual', owner: 'Revisão', status: 'waiting', detail: 'Aguardando escolha da paleta.' },
    { title: 'Agendar a publicação', owner: 'Conteúdo', status: 'planned' },
  ],
};

function loadPlan(plan: ChatOfficePlan) {
  const engine = new OfficeEngine();
  const ts = Date.now();
  const keys = plan.tasks.map((task, index) => {
    const event = { provider: 'chatgpt' as const, ts, sessionId: `tarefa-${index + 1}`, projectName: plan.title,
      agentName: task.owner ?? task.title, agentRole: task.title, simulated: standalone };
    engine.ingest({ ...event, kind: 'session.start' });
    const kind = lifecycle[task.status];
    if (kind) engine.ingest({ ...event, kind });
    return `chatgpt:${event.sessionId}`;
  });
  const store = useOfficeStore.getState();
  store.clearAll();
  store.applySnapshot(engine.snapshot());
  return keys;
}

const root = createRoot(document.getElementById('root')!);
const bridge = standalone ? null : new App({ name: 'Sohara Agent', version: '1.0.0' });

function Board({ plan, keys }: { plan: ChatOfficePlan; keys: string[] }) {
  const [scene, setScene] = useState(true);
  const [zoomed, setZoomed] = useState(false);
  const [screenError, setScreenError] = useState(false);
  const selected = useOfficeStore((s) => s.selectedKey);
  const focus = useOfficeStore((s) => s.focus);
  const select = useOfficeStore((s) => s.select);
  const camera = useOfficeStore((s) => s.camera);
  const selectedTask = plan.tasks[keys.indexOf(selected ?? '')];
  const modes = bridge?.getHostContext()?.availableDisplayModes ?? [];
  const canExpand = modes.includes('fullscreen') && modes.includes('inline');
  const completed = plan.tasks.filter((task) => task.status === 'done').length;

  async function toggleFullscreen() {
    if (!bridge) return;
    setScreenError(false);
    try {
      const response = await bridge.requestDisplayMode({ mode: zoomed ? 'inline' : 'fullscreen' });
      setZoomed(response.mode === 'fullscreen');
    } catch {
      setScreenError(true);
    }
  }

  return (
    <main className="chat-office">
      <header className="office-heading">
        <div>
          <div className="office-brand"><span aria-hidden="true">◈</span> Sohara Agent</div>
          <h1>{plan.title}</h1>
          <p>{standalone ? 'Demonstração com tarefas fictícias' : 'Quadro de tarefas da conversa'}</p>
        </div>
        <div className="office-progress">
          <strong>{completed}/{plan.tasks.length}</strong>
          <small>Concluídas</small>
        </div>
      </header>

      <ul className="office-metrics" aria-label="Tarefas por status">
        {taskStates.map((state) => <li key={state} data-status={state}>
          <span className="status-dot" />
          <strong>{plan.tasks.filter((task) => task.status === state).length}</strong>
          {statusText[state]}
        </li>)}
      </ul>

      <div className="office-toolbar">
        <button type="button" aria-pressed={scene} onClick={() => setScene((visible) => !visible)}>Cena 3D</button>
        {scene && <button type="button" onClick={() => camera('reset')}>Recentrar</button>}
        {canExpand && <button type="button" onClick={() => void toggleFullscreen()}>{zoomed ? 'Voltar ao chat' : 'Expandir'}</button>}
        {screenError && <span role="status">Não foi possível mudar o tamanho.</span>}
      </div>

      <div className={`office-content ${scene ? 'has-scene' : ''}`}>
        {scene && <section className="office-scene" aria-label="Escritório 3D">
          <OfficeCanvas variant="app" />
        </section>}
        <section className="office-tasks" aria-label="Tarefas">
          <h2>Tarefas</h2>
          {plan.tasks.length === 0 && <p>Adicione tarefas à conversa para montar o quadro.</p>}
          <ul>
            {plan.tasks.map((task, index) => <li key={keys[index]}>
              <button type="button" className="task-card" data-status={task.status} aria-pressed={keys[index] === selected}
                onClick={() => { select(keys[index]); if (scene) focus(keys[index]); }}>
                <span className="task-title">{task.title}</span>
                <span className="task-status"><span className="status-dot" />{statusText[task.status]}</span>
                {task.owner && <span className="task-owner">{task.owner}</span>}
              </button>
            </li>)}
          </ul>
        </section>
      </div>
      {selectedTask && <section className="office-detail" aria-label="Detalhes da tarefa">
        <div><h2>{selectedTask.title}</h2><p>{selectedTask.detail || statusText[selectedTask.status]}</p></div>
        <button type="button" onClick={() => select(null)}>Fechar detalhes</button>
      </section>}
    </main>
  );
}

let revision = 0;
function showPlan(plan: ChatOfficePlan) {
  const keys = loadPlan(plan);
  root.render(<Board key={++revision} plan={plan} keys={keys} />);
}

const store = useOfficeStore.getState();
useOfficeStore.setState({ settings: { ...store.settings, locale: 'pt-BR', quality: 'medium', animations: !window.matchMedia('(prefers-reduced-motion: reduce)').matches } });

if (bridge) {
  root.render(<p className="office-message" role="status">Preparando o escritório Sohara Agent…</p>);
  bridge.ontoolresult = (result) => {
    const parsed = chatOfficeInput.safeParse(result.structuredContent);
    if (parsed.success) showPlan(parsed.data);
    else root.render(<p className="office-message" role="alert">O quadro recebido está incompleto. Peça ao ChatGPT para abri-lo novamente.</p>);
  };
  bridge.ontoolcancelled = () => root.render(<p className="office-message" role="status">A abertura do quadro foi cancelada.</p>);
  void bridge.connect().catch(() => {
    root.render(<p className="office-message" role="alert">Não foi possível conectar o Sohara Agent à conversa.</p>);
  });
} else {
  showPlan(example);
}
