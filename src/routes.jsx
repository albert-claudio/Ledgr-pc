import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import Login from "./(auth)/login";
import Signup from "./(auth)/signup";
import CheckEmail from "./(auth)/check-email";
import Reset from "./(auth)/reset";
import VerifyCode from "./(auth)/verify-code";
import ResetPassword from "./(auth)/reset-password";
import RootLayout from "./_layout";
import AuthCallbackPage from "./auth-callback";
import CatalogPage from "./catalog";
import DebugSteamPage from "./debug-steam";
import DiaryPage from "./diary";
import SteamAuthPage from "./steam-auth";
import TabsLayout from "./(tabs)/_layout";
import HomeTab from "./(tabs)/index";
import SearchTab from "./(tabs)/search";
import CollectionTab from "./(tabs)/collection";
import ProfileTab from "./(tabs)/profile";
import CollectionDetailPage from "./collection/[id]";
import StatusCollectionPage from "./collection/status/[status]";
import GameLayout from "./games/_layout";
import GameDetailPage from "./games/[id]";
import PublicProfilePage from "./u/[id]";
import { useSupabaseAuth } from "./providers/SupabaseAuthProvider";
import "./css/auth-gate.css";

function AuthGateMessage({ title, message }) {
  return (
    <main className="auth-gate">
      <section className="auth-gate__card">
        <h1 className="auth-gate__title">{title}</h1>
        <p className="auth-gate__text">{message}</p>
      </section>
    </main>
  );
}

function ProtectedRoute() {
  const { configured, configError, loading, user } = useSupabaseAuth();

  if (loading) {
    return <AuthGateMessage title="Carregando sessao" message="Validando autenticacao..." />;
  }

  if (!configured) {
    return <AuthGateMessage title="Supabase nao configurado" message={configError || ""} />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

function PublicOnlyRoute() {
  const { configured, loading, user } = useSupabaseAuth();

  if (loading && configured) {
    return <AuthGateMessage title="Carregando sessao" message="Validando autenticacao..." />;
  }

  if (user) {
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
}

export default function RoutesApp() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicOnlyRoute />}>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/check-email" element={<CheckEmail />} />
          <Route path="/reset" element={<Reset />} />
          <Route path="/verify-code" element={<VerifyCode />} />
        </Route>
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/auth-callback" element={<AuthCallbackPage />} />
        <Route path="/steam-auth" element={<SteamAuthPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<RootLayout />}>
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/debug-steam" element={<DebugSteamPage />} />
            <Route path="/diary" element={<DiaryPage />} />
          </Route>
          <Route element={<TabsLayout />}>
            <Route path="/home" element={<HomeTab />} />
            <Route path="/search" element={<SearchTab />} />
            <Route path="/collection" element={<CollectionTab />} />
            <Route path="/collection/:id" element={<CollectionDetailPage />} />
            <Route path="/collection/status/:status" element={<StatusCollectionPage />} />
            <Route path="/profile" element={<ProfileTab />} />
          </Route>
          <Route element={<GameLayout />}>
            <Route path="/games/:id" element={<GameDetailPage />} />
            <Route path="/game/:id" element={<GameDetailPage />} />
          </Route>
        </Route>
        <Route path="/u/:id" element={<PublicProfilePage />} />
        <Route path="/tabs" element={<Navigate to="/home" replace />} />
        <Route path="*" element={<Login />} />
      </Routes>
    </BrowserRouter>
  );
}
