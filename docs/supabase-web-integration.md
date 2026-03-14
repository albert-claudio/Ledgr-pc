# Supabase Web Integration

## Status

O frontend web agora ja esta preparado para usar o mesmo projeto Supabase do app React Native.

Ja foi implementado:

- cliente browser do Supabase em `src/lib/supabase.ts`
- helpers de auth em `src/lib/auth.ts`
- provider de sessao em `src/providers/SupabaseAuthProvider.tsx`
- guards de rota em `src/routes.jsx`
- login real com `signInWithPassword`
- signup real via Edge Function `password-signup`
- checagem de username via Edge Function `username-check`
- reset de senha via `resetPasswordForEmail`
- callback real em `/auth-callback`
- atualizacao de senha em `/reset-password`
- fluxo Steam web base em `/steam-auth`
- inicio do fluxo Steam pela tela de perfil

## Env da Web

Arquivos criados:

- `.env.local`
- `.env.example`

Variaveis usadas pela web:

- `VITE_APP_URL`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Para desenvolvimento local:

```env
VITE_APP_URL=http://localhost:5173
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_ANON_KEY_PUBLICA
```

## Ajustes Manuais no Supabase

Esses ajustes precisam existir no projeto remoto usado pela web.

### 1. Auth URLs

No painel do Supabase:

- `Authentication > URL Configuration`

Defina:

- `Site URL`: `http://localhost:5173`

Adicione em `Additional Redirect URLs`:

- `http://localhost:5173`
- `http://localhost:5173/auth-callback`
- `http://localhost:5173/reset-password`
- `http://localhost:5173/steam-auth`

Quando for para ambiente publicado, adicione tambem o dominio final equivalente.

## 2. Edge Function envs

A function `password-signup` usa redirect de confirmacao de e-mail.

Configure no ambiente das Edge Functions pelo menos uma destas:

- `EMAIL_VERIFY_REDIRECT=http://localhost:5173/auth-callback`
- ou `SUPABASE_SITE_URL=http://localhost:5173`

Se isso nao existir, a function pode cair no fallback atual e mandar o usuario para uma URL errada.

## 3. Edge Functions que precisam estar publicadas

Para a web funcionar com o backend atual, garanta deploy destas functions:

- `password-signup`
- `username-check`
- `steam_openid`
- `steam_link`
- `steam_sync_start`
- `steam_sync_status`
- `steam_sync_worker`
- `steam_sync`

Observacao:

- `igdb-proxy` existe no projeto remoto, mas o diretório local `supabase/functions/igdb-proxy` está vazio neste repositório. Entao ela nao entra num redeploy consistente ate esse codigo ser restaurado ou a referencia ser removida.

## 4. Secrets do backend

Estas chaves nao vao para o browser, mas precisam continuar configuradas no Supabase:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SERVICE_ROLE_KEY`
- `STEAM_API_KEY`

E, se a stack atual usar IGDB/Twitch nas functions:

- `TWITCH_CLIENT_ID`
- `TWITCH_CLIENT_SECRET`

## 5. Local CLI config

O arquivo `supabase/config.toml` foi alinhado para `http://localhost:5173` no setup local.

Isso ajuda se voce rodar Supabase local via CLI, mas nao altera sozinho o projeto remoto.

## Fluxos Cobertos

### Login

- tela web chama `supabase.auth.signInWithPassword`
- sessao fica persistida no browser
- rotas protegidas passam a abrir normalmente

### Signup

- tela web chama a Edge Function `password-signup`
- perfil continua sendo criado no mesmo banco atual
- confirmacao de e-mail continua no mesmo fluxo do backend existente

### Reset de senha

- tela `/reset` envia e-mail pelo Supabase Auth
- callback web trata `code`, `token_hash` e sessao vinda na URL
- tela `/reset-password` atualiza a senha com `supabase.auth.updateUser`

### Steam

- tela de perfil dispara `steam_openid`
- browser salva `state` em `sessionStorage`
- `/steam-auth` valida retorno, chama `steam_link` e inicia `steam_sync_start`

## Observacoes

- Nao foi criado outro projeto Supabase porque o schema atual, as policies e as functions ja suportam reuso entre clientes.
- O ponto principal era adaptar o cliente web, envs e redirects.
- Se o painel remoto ainda estiver com URLs antigas como `127.0.0.1:3000`, os fluxos web de confirmacao e recovery podem falhar mesmo com o frontend correto.
