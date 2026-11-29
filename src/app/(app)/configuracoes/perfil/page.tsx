import { requireOrg } from "@/lib/org";
import { Card, Field, PageHeader } from "@/components/page";
import { StateForm } from "@/components/state-form";
import { UserAvatar } from "@/components/user-avatar";
import { removeAvatar, saveAccent, saveAvatar } from "../../config-actions";
import { AccentPicker } from "@/components/accent-picker";
import { DEFAULT_ACCENT, isHex } from "@/lib/accent";

export default async function ProfileSettings() {
  const { user } = await requireOrg();
  const avatar = user.user_metadata?.avatar_url as string | undefined;
  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Perfil" crumbs={[{ href: "/configuracoes", label: "Configurações" }]} />
      <Card title="Foto de perfil">
        <div className="flex flex-wrap items-center gap-6 p-5">
          <UserAvatar email={user.email ?? ""} url={avatar} size={96} />
          <StateForm action={saveAvatar} className="flex min-w-0 flex-1 flex-col gap-3">
            <Field label="Nova foto" hint="JPG, PNG ou WebP, até 2 MB. Quadrada fica melhor.">
              <input name="avatar" type="file" accept="image/jpeg,image/png,image/webp" required className="sd-field-input" />
            </Field>
            <div className="flex flex-wrap gap-2">
              <button className="sd-btn sd-btn-primary">Salvar foto</button>
            </div>
          </StateForm>
        </div>
        {avatar && (
          <form action={removeAvatar} className="border-t border-line p-5">
            <button className="sd-btn sd-btn-ghost sd-btn-sm text-erro-ink">Remover foto</button>
          </form>
        )}
      </Card>
      <Card title="Cor de destaque">
        <StateForm action={saveAccent}>
          <AccentPicker current={isHex(user.user_metadata?.accent) ? user.user_metadata.accent : DEFAULT_ACCENT} />
          <button className="sd-btn sd-btn-primary self-start">Salvar cor</button>
        </StateForm>
      </Card>
      <Card title="Conta">
        <div className="flex flex-col gap-1 p-5">
          <span className="label uppercase text-ink-muted">E-mail de acesso</span>
          <span className="font-mono">{user.email}</span>
        </div>
      </Card>
    </div>
  );
}
