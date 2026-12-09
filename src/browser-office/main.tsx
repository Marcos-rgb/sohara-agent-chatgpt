import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { emptyOffice, isActiveChat, STORAGE_KEY, type BrowserOfficeState } from '../../extensions/chatgpt-browser/presence.js';
import { Neighborhood } from './Neighborhood.tsx';
import './office.css';

type Changes = Record<string, { newValue?: BrowserOfficeState }>;
declare const chrome: {
  runtime: { sendMessage: (message: { kind: string; id: string }) => Promise<boolean> };
  storage: {
    local: { get: (key: string) => Promise<Record<string, BrowserOfficeState>> };
    onChanged: {
      addListener: (listener: (changes: Changes, area: string) => void) => void;
      removeListener: (listener: (changes: Changes, area: string) => void) => void;
    };
  };
};

const PAGE_SIZE = 9;
const browserStorage = typeof chrome !== 'undefined' ? chrome.storage : undefined;
const formatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

function Office() {
  const [state, setState] = useState(emptyOffice);
  const [now, setNow] = useState(Date.now);
  const [page, setPage] = useState(0);
  const [error, setError] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!browserStorage) return;
    let canceled = false;
    let receivedUpdate = false;
    const update = (changes: Changes, area: string) => {
      if (area !== 'local' || !changes[STORAGE_KEY]) return;
      receivedUpdate = true;
      setLoaded(true);
      setState(changes[STORAGE_KEY].newValue ?? emptyOffice());
    };
    browserStorage.onChanged.addListener(update);
    void browserStorage.local.get(STORAGE_KEY).then((stored) => {
      if (canceled) return;
      if (!receivedUpdate) setState(stored[STORAGE_KEY] ?? emptyOffice());
      setLoaded(true);
    }).catch(() => { if (!canceled) setError('Não foi possível abrir o escritório armazenado neste Chrome.'); });
    const clock = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => {
      canceled = true;
      window.clearInterval(clock);
      browserStorage.onChanged.removeListener(update);
    };
  }, []);

  async function forget(id: string) {
    setError('');
    try {
      if (!(await chrome.runtime.sendMessage({ kind: 'forget', id }))) throw new Error('Não salvo');
    } catch {
      setError('Não foi possível tirar essa casinha do escritório.');
    }
  }

  const lots = [...state.chats].reverse().map((chat) => ({ ...chat, active: isActiveChat(state, chat.id, now) }));
  const pages = Math.max(1, Math.ceil(lots.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const visible = lots.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);

  return (
    <main>
      <header>
        <p className="brand"><span aria-hidden="true">◆</span> Sohara Agent</p>
        <h1>Escritório do ChatGPT</h1>
        <p>As conversas que você abre neste Chrome ganham uma casinha.</p>
        <a href="https://chatgpt.com/" target="_blank" rel="noreferrer">Abrir ChatGPT</a>
      </header>

      {!browserStorage && <p role="alert">Abra esta página pelo ícone da extensão Sohara Agent no Chrome.</p>}
      {error && <p role="alert">{error}</p>}
      {browserStorage && !loaded && !error && <p role="status">Carregando escritório…</p>}
      {loaded && visible.length === 0 && <section className="empty">
        <h2>Nenhuma conversa aberta ainda</h2>
        <p>Abra uma conversa no ChatGPT. Se você acabou de instalar a extensão, recarregue a aba do ChatGPT primeiro.</p>
      </section>}

      {visible.length > 0 && <>
        <div className="summary"><span><strong>{lots.length}</strong> {lots.length === 1 ? 'casinha' : 'casinhas'}</span><span><strong>{lots.filter((lot) => lot.active).length}</strong> em uso</span></div>
        <div className="workspace">
          <section className="scene" aria-label="Casinhas em 3D"><Neighborhood lots={visible} /></section>
          <section className="directory" aria-label="Conversas">
            <h2>Conversas</h2>
            <ul>{visible.map((lot) => <li key={lot.id}>
              <div>
                <strong>Conversa {String(lot.number).padStart(2, '0')}</strong>
                <small>{formatter.format(lot.firstSeen)}</small>
              </div>
              <span className={lot.active ? 'active' : 'idle'}>{lot.active ? 'Em uso' : 'Na casinha'}</span>
              <button type="button" aria-label={`Tirar a conversa ${lot.number} do escritório`} onClick={() => void forget(lot.id)}>Ocultar</button>
            </li>)}</ul>
          </section>
        </div>
        {pages > 1 && <nav aria-label="Páginas das conversas">
          <button type="button" disabled={current === 0} onClick={() => setPage(current - 1)}>Anterior</button>
          <span>{current + 1} de {pages}</span>
          <button type="button" disabled={current === pages - 1} onClick={() => setPage(current + 1)}>Próxima</button>
        </nav>}
      </>}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<Office />);
