import { useMemo, useState } from 'react';
import { debugDiagnostics } from './root-pages-data';
import './css/debug-steam.css';

type DiagnosticStatus = 'ok' | 'warning' | 'error';

function nextStatus(current: DiagnosticStatus): DiagnosticStatus {
  if (current === 'ok') return 'warning';
  if (current === 'warning') return 'error';
  return 'ok';
}

export default function DebugSteamPage() {
  const [items, setItems] = useState(debugDiagnostics);
  const [busy, setBusy] = useState(false);

  const summary = useMemo(() => {
    return {
      ok: items.filter((item) => item.status === 'ok').length,
      warning: items.filter((item) => item.status === 'warning').length,
      error: items.filter((item) => item.status === 'error').length,
    };
  }, [items]);

  function handleRefresh() {
    setBusy(true);
    window.setTimeout(() => {
      setItems((current) =>
        current.map((item, index) =>
          index % 2 === 0 ? { ...item, status: nextStatus(item.status as DiagnosticStatus) } : item
        )
      );
      setBusy(false);
    }, 700);
  }

  function handleSync() {
    setBusy(true);
    window.setTimeout(() => {
      setItems((current) =>
        current.map((item) => ({
          ...item,
          status: 'ok',
          message: `${item.name}: fluxo web validado com sucesso.`,
        }))
      );
      setBusy(false);
    }, 1100);
  }

  return (
    <section className="debug-steam-page">
      <header className="debug-steam-page__header">
        <div>
          <p className="debug-steam-page__eyebrow">Debug Steam</p>
          <h2 className="debug-steam-page__title">Painel de diagnostico convertido para web</h2>
        </div>
        <p className="debug-steam-page__text">
          Esta versao troca consultas mobile por um painel local com estados de validacao.
        </p>
      </header>

      <section className="debug-steam-page__summary">
        <article>
          <strong>{summary.ok}</strong>
          <span>OK</span>
        </article>
        <article>
          <strong>{summary.warning}</strong>
          <span>Aviso</span>
        </article>
        <article>
          <strong>{summary.error}</strong>
          <span>Erro</span>
        </article>
      </section>

      <div className="debug-steam-page__actions">
        <button type="button" onClick={handleRefresh} disabled={busy}>
          {busy ? 'Atualizando...' : 'Atualizar checks'}
        </button>
        <button type="button" onClick={handleSync} disabled={busy}>
          {busy ? 'Sincronizando...' : 'Simular sync'}
        </button>
      </div>

      <div className="debug-steam-page__list">
        {items.map((item) => (
          <article key={item.id} className={`debug-steam-page__card debug-steam-page__card--${item.status}`}>
            <div className="debug-steam-page__card-head">
              <strong>{item.name}</strong>
              <span>{item.status}</span>
            </div>
            <p>{item.message}</p>
            <small>{item.details}</small>
          </article>
        ))}
      </div>
    </section>
  );
}
