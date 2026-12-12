import { SubmitButton } from "@/components/submit-button";
import { requireOrg } from "@/lib/org";
import { Card, PageHeader } from "@/components/page";
import { StateForm } from "@/components/state-form";
import { ImageField } from "@/components/image-field";
import { removeAvatar, saveAccent, saveAvatar } from "../../config-actions";
import { AccentPicker } from "@/components/accent-picker";
import { PushToggle } from "@/components/push-toggle";
import { DEFAULT_ACCENT, isHex } from "@/lib/accent";

export default async function ProfileSettings() {
  const { user } = await requireOrg();
  const avatar = user.user_metadata?.avatar_url as string | undefined;
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Perfil" crumbs={[{ href: "/configuracoes", label: "Configurações" }]} />
      <Card title="Foto de perfil">
        <StateForm action={saveAvatar} className="flex flex-wrap items-center gap-6 p-5">
          <ImageField name="avatar" current={avatar ?? null} fallback={(user.email ?? "?")[0].toUpperCase()} label="Nova foto" hint="JPG, PNG ou WebP, até 2 MB. Quadrada fica melhor."
            boxClass="sd-me" boxStyle={{ width: 96, height: 96, fontSize: 38 }}>
            <SubmitButton className="sd-btn sd-btn-primary self-start">Salvar foto</SubmitButton>
          </ImageField>
        </StateForm>
        {avatar && (
          <form action={removeAvatar} className="border-t border-line p-5">
            <SubmitButton className="sd-btn sd-btn-ghost sd-btn-sm text-erro-ink">Remover foto</SubmitButton>
          </form>
        )}
      </Card>
      <Card title="Avisos no celular">
        <div className="flex flex-col gap-3 p-5">
          <p className="small text-ink-muted">Receba um aviso quando um pagamento cair, quando o cliente aprovar um orçamento, contrato ou corte, e quando chegar contato novo pelo portfólio. Ligue em cada aparelho que quiser.</p>
          <PushToggle />
        </div>
      </Card>
      <Card title="Cor de destaque">
        <StateForm action={saveAccent}>
          <AccentPicker current={isHex(user.user_metadata?.accent) ? user.user_metadata.accent : DEFAULT_ACCENT} />
          <SubmitButton className="sd-btn sd-btn-primary self-start">Salvar cor</SubmitButton>
        </StateForm>
      </Card>
      <Card title="Conta">
        <div className="flex flex-col gap-1 p-5">
          <span className="label text-ink-muted">E-mail de acesso</span>
          <span className="font-mono">{user.email}</span>
        </div>
      </Card>
    </div>
  );
}
