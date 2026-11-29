import { Field } from "@/components/page";
import { PhoneInput } from "@/components/phone-input";

export type ClientData = { name?: string | null; company?: string | null; email?: string | null; phone?: string | null; document?: string | null; address?: string | null; legal_rep?: string | null; notes?: string | null };

export function ClientFields({ c = {} }: { c?: ClientData }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Nome"><input name="name" required defaultValue={c.name ?? ""} className="sd-field-input" /></Field>
      <Field label="Empresa" hint="Se houver"><input name="company" defaultValue={c.company ?? ""} className="sd-field-input" /></Field>
      <Field label="CPF/CNPJ"><input name="document" defaultValue={c.document ?? ""} className="sd-field-input" /></Field>
      <Field label="E-mail"><input name="email" type="email" defaultValue={c.email ?? ""} className="sd-field-input" /></Field>
      <Field label="WhatsApp"><PhoneInput name="phone" defaultValue={c.phone} /></Field>
      <Field label="Responsável legal" hint="Se o cliente for empresa: quem assina"><input name="legal_rep" defaultValue={c.legal_rep ?? ""} className="sd-field-input" /></Field>
      <Field label="Endereço completo" hint="Usado nos contratos" className="sm:col-span-2"><input name="address" defaultValue={c.address ?? ""} className="sd-field-input" /></Field>
      <Field label="Observações" className="sm:col-span-2"><input name="notes" defaultValue={c.notes ?? ""} className="sd-field-input" /></Field>
    </div>
  );
}
