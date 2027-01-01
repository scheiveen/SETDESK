// Versão que está no ar (commit do build). O app aberto compara com a dele para oferecer "Atualizar".
export function GET() {
  return Response.json({ version: process.env.APP_VERSION });
}
