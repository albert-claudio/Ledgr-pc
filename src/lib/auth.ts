import type { AuthOtpResponse } from '@supabase/supabase-js';
import { buildAppUrl, getSupabaseConfigError, supabase } from './supabase';

type AuthResult = {
  success: boolean;
  message?: string;
  redirectTo?: string;
};

type UsernameCheckResult = {
  available: boolean;
  message?: string;
  suggestions?: string[];
};

type SignupPayload = {
  username: string;
  email: string;
  password: string;
};

function getClient() {
  if (!supabase) throw new Error(getSupabaseConfigError());
  return supabase;
}

function buildSuggestions(username: string) {
  const base = username.replace(/[^a-z0-9_.-]/g, '').slice(0, 14) || 'user';
  const year = new Date().getFullYear();
  return [`${base}${year}`, `${base}_${Math.floor(100 + Math.random() * 899)}`, `${base}.ledgr`];
}

export async function loginWithPassword(email: string, password: string): Promise<AuthResult> {
  const client = getClient();
  const { error } = await client.auth.signInWithPassword({ email, password });

  if (error) {
    return { success: false, message: error.message || 'Nao foi possivel autenticar.' };
  }

  return { success: true, redirectTo: '/home' };
}

export async function signupWithPassword(payload: SignupPayload): Promise<AuthResult> {
  const client = getClient();
  const { data, error } = await client.functions.invoke('password-signup', {
    body: {
      username: payload.username,
      email: payload.email,
      password: payload.password,
      displayName: payload.username,
    },
  });

  if (error) {
    return { success: false, message: error.message || 'Falha ao chamar a function de cadastro.' };
  }

  if (!data?.ok) {
    return { success: false, message: data?.message || 'Nao foi possivel criar sua conta.' };
  }

  return {
    success: true,
    redirectTo: `/check-email?email=${encodeURIComponent(payload.email)}`,
  };
}

export async function checkUsernameAvailability(username: string): Promise<UsernameCheckResult> {
  const client = getClient();
  const { data, error } = await client.functions.invoke('username-check', {
    body: { username },
  });

  if (error) {
    return {
      available: false,
      message: error.message || 'Nao foi possivel verificar o username.',
      suggestions: buildSuggestions(username),
    };
  }

  const exists = Boolean(data?.exists);
  return {
    available: !exists,
    message: exists ? 'Username indisponivel.' : 'Username disponivel.',
    suggestions: exists ? buildSuggestions(username) : [],
  };
}

export async function sendResetEmail(email: string): Promise<AuthResult> {
  const client = getClient();
  const redirectTo = buildAppUrl('/auth-callback', { next: '/reset-password' });
  const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo });

  if (error) {
    return { success: false, message: error.message || 'Nao foi possivel enviar o e-mail de recuperacao.' };
  }

  return {
    success: true,
    message: 'Enviamos o link de recuperacao. Verifique sua caixa de entrada e spam.',
  };
}

export async function resendSignupEmail(email: string): Promise<AuthResult> {
  const client = getClient();
  const { error } = await client.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: buildAppUrl('/auth-callback') },
  });

  if (error) {
    return { success: false, message: error.message || 'Nao foi possivel reenviar o e-mail.' };
  }

  return {
    success: true,
    message: 'E-mail reenviado com sucesso. Confira caixa de entrada e spam.',
  };
}

export async function verifyRecoveryCode(email: string, token: string): Promise<AuthOtpResponse> {
  const client = getClient();
  return client.auth.verifyOtp({
    email,
    token,
    type: 'recovery',
  });
}

export async function updatePassword(password: string): Promise<AuthResult> {
  const client = getClient();
  const { error } = await client.auth.updateUser({ password });

  if (error) {
    return { success: false, message: error.message || 'Nao foi possivel atualizar a senha.' };
  }

  return { success: true, message: 'Senha atualizada com sucesso.', redirectTo: '/home' };
}
