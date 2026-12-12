import { SubmitButton } from "@/components/submit-button";
import { requireOrg } from "@/lib/org";
import { Card, PageHeader } from "@/components/page";
import { StateForm } from "@/components/state-form";
import { MenuEditor } from "@/components/menu-editor";
import { DOCK_SIZE, parseNav } from "@/lib/nav";
import { saveNav } from "../../config-actions";

export default async function MenuSettings() {
  const { user } = await requireOrg();
  const nav = parseNav(user.user_metadata?.nav);
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Menu" crumbs={[{ href: "/configuracoes", label: "Configurações" }]} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card title="Computador · menu lateral">
          <StateForm action={saveNav}>
            <p className="small text-ink-muted">Marque o que aparece no menu e use as setas para mudar a ordem.</p>
            <MenuEditor name="side" initial={nav.side} locked={["configuracoes"]} />
            <div className="flex flex-wrap gap-2">
              <SubmitButton className="sd-btn sd-btn-primary">Salvar menu</SubmitButton>
              <button name="reset" value="side" formNoValidate className="sd-btn sd-btn-ghost">Voltar ao padrão</button>
            </div>
          </StateForm>
        </Card>
        <Card title="Celular · barra de baixo">
          <StateForm action={saveNav}>
            <p className="small text-ink-muted">Escolha os {DOCK_SIZE} atalhos da barra, na ordem. Os 2 primeiros ficam à esquerda do botão +, os outros à direita. O resto vai para a página Mais.</p>
            <MenuEditor name="dock" initial={nav.dock} max={DOCK_SIZE} />
            <div className="flex flex-wrap gap-2">
              <SubmitButton className="sd-btn sd-btn-primary">Salvar barra</SubmitButton>
              <button name="reset" value="dock" formNoValidate className="sd-btn sd-btn-ghost">Voltar ao padrão</button>
            </div>
          </StateForm>
        </Card>
      </div>
    </div>
  );
}
