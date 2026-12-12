import { googleConfigured } from "@/lib/google";
import { LAUNCHED } from "@/lib/launch";
import { LoginScreen } from "./login-screen";

// Entrar e criar conta são a mesma tela: se o e-mail não tem conta, ela é criada (depois do lançamento).
export default function LoginPage() {
  return <LoginScreen google={googleConfigured()} launched={LAUNCHED} />;
}
