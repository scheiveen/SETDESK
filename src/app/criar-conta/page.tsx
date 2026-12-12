import type { Metadata } from "next";
import LoginPage from "../login/page";

export const metadata: Metadata = { title: "Criar conta" };

// Mesmo caminho do login (links antigos e convites ainda apontam para cá).
export default LoginPage;
