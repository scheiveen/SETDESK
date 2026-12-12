import { googleConfigured } from "@/lib/google";
import { LAUNCHED } from "@/lib/launch";
import { LoginScreen } from "./login-screen";
import { DesktopLogin } from "./desktop-login";

// Celular: tela nova em etapas. Desktop: o login antigo (arte com título + Google e e-mail com senha).
export function AuthPage({ mode }: { mode: "entrar" | "criar" }) {
  return (
    <>
      <div className="sd-only-mobile"><LoginScreen google={googleConfigured()} launched={LAUNCHED} /></div>
      <div className="sd-only-desktop"><DesktopLogin mode={mode} /></div>
    </>
  );
}

export default function LoginPage() {
  return <AuthPage mode="entrar" />;
}
