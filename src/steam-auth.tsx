import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  clearSteamAuthState,
  getSteamAuthState,
  getSteamSyncStatus,
  linkSteamAccount,
  startSteamSync,
} from './lib/steam-auth';
import { getSupabaseConfigError, supabase } from './lib/supabase';
import './css/steam-auth.css';

type SteamAuthState = 'loading' | 'success' | 'error';

export default function SteamAuthPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [state, setState] = useState<SteamAuthState>('loading');
  const [progress, setProgress] = useState(12);
  const [message, setMessage] = useState('Validando retorno da Steam...');

  useEffect(() => {
    const steamId = searchParams.get('steamid');
    const stateParam = searchParams.get('state');

    if (!supabase) {
      setState('error');
      setMessage(getSupabaseConfigError());
      return;
    }

    if (!steamId || !stateParam) {
      setState('error');
      setMessage('Parametros da Steam ausentes na URL.');
      return;
    }

    let active = true;
    const stored = getSteamAuthState();

    if (!stored || stored.state !== stateParam) {
      setState('error');
      setMessage('Estado da autenticacao Steam invalido ou expirado.');
      return;
    }

    async function run() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.user) {
          throw new Error('Faca login antes de concluir a vinculacao com a Steam.');
        }

        setProgress(30);
        setMessage('Vinculando conta Steam...');
        await linkSteamAccount(steamId);

        setProgress(55);
        setMessage('Iniciando sincronizacao da biblioteca...');
        const start = await startSteamSync(false);
        const jobId = Number(start?.job_id || 0) || undefined;

        if (!jobId) {
          setProgress(100);
          setState('success');
          setMessage('Conta Steam vinculada com sucesso.');
          clearSteamAuthState();
          window.setTimeout(() => navigate('/profile', { replace: true }), 900);
          return;
        }

        for (let attempt = 0; attempt < 20 && active; attempt += 1) {
          const status = await getSteamSyncStatus(jobId);
          const library = status?.library;
          const nextProgress = Number(library?.progress ?? 0);

          if (Number.isFinite(nextProgress) && nextProgress > 0) {
            setProgress(Math.min(100, nextProgress));
          }

          if (library?.detail) {
            setMessage(String(library.detail));
          }

          if (library?.status === 'completed') {
            clearSteamAuthState();
            setProgress(100);
            setState('success');
            setMessage('Conta Steam vinculada e biblioteca sincronizada.');
            window.setTimeout(() => navigate('/profile', { replace: true }), 900);
            return;
          }

          if (library?.status === 'failed') {
            throw new Error(String(library.detail || 'A sincronizacao com a Steam falhou.'));
          }

          await new Promise((resolve) => window.setTimeout(resolve, 1500));
        }

        clearSteamAuthState();
        setProgress(100);
        setState('success');
        setMessage('Conta Steam vinculada. A sincronizacao segue em segundo plano.');
        window.setTimeout(() => navigate('/profile', { replace: true }), 900);
      } catch (error) {
        clearSteamAuthState();
        if (!active) return;
        setState('error');
        setMessage(error instanceof Error ? error.message : 'Nao foi possivel concluir a integracao com a Steam.');
      }
    }

    run();

    return () => {
      active = false;
    };
  }, [navigate, searchParams]);

  return (
    <section className="steam-auth-page">
      <div className="steam-auth-page__card">
        <span className={`steam-auth-page__badge steam-auth-page__badge--${state}`}>
          {state === 'loading' ? 'Conectando' : state === 'success' ? 'Concluido' : 'Erro'}
        </span>
        <h2>Steam Auth</h2>
        <p>{message}</p>

        {state !== 'error' ? (
          <div className="steam-auth-page__progress">
            <div className="steam-auth-page__progress-bar" style={{ width: `${progress}%` }} />
          </div>
        ) : null}

        {state === 'error' ? (
          <Link className="steam-auth-page__link" to="/profile">
            Voltar para perfil
          </Link>
        ) : null}
      </div>
    </section>
  );
}
