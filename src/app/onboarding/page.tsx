import { createOrganization } from "./actions";

export default function OnboardingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
      {/* eslint-disable-next-line @next/next/no-img-element -- SVG estático da marca */}
      <img src="/brand/setdesk-icone-app.svg" alt="" width={48} height={48} />
      <h1 className="title-1 text-center">Qual o nome da sua produtora?</h1>
      <form action={createOrganization} className="flex w-full max-w-sm flex-col gap-3">
        <input name="name" required aria-label="Nome da produtora" placeholder="Correnteza Filmes" className="sd-field-input" />
        <button className="sd-btn sd-btn-primary justify-center">Continuar</button>
      </form>
    </main>
  );
}
