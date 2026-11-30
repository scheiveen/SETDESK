// Antes do lançamento só administradores da plataforma (tabela platform_admins) usam o app.
// Liga com NEXT_PUBLIC_LAUNCHED=1 na Vercel: hoje só na branch `lancamento` (preview protegido); no lançamento, em produção.
export const LAUNCHED = process.env.NEXT_PUBLIC_LAUNCHED === "1";
