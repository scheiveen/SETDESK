import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LAUNCHED } from "@/lib/launch";
import { AuthPage } from "../login/page";

export const metadata: Metadata = { title: "Criar conta" };

// Cadastro aberto só depois do lançamento; antes disso, volta para o login.
export default function SignUpPage() {
  if (!LAUNCHED) redirect("/login");
  return <AuthPage mode="criar" />;
}
