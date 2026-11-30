// Antes do lançamento só administradores da plataforma (tabela platform_admins) usam o app.
// Liga com NEXT_PUBLIC_LAUNCHED=1 na Vercel: hoje só na branch `lancamento` (preview protegido); no lançamento, em produção.
export const LAUNCHED = process.env.NEXT_PUBLIC_LAUNCHED === "1";
// Página inicial com "Começar grátis" e preços. Fora disso ela mostra a lista de espera, mesmo com o app aberto.
export const LP_OPEN = LAUNCHED && process.env.NEXT_PUBLIC_LP_OPEN === "1";
