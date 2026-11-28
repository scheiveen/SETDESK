// Foto do usuário ou, sem foto, a inicial do e-mail.
export function UserAvatar({ email, url, size = 40 }: { email: string; url?: string | null; size?: number }) {
  return (
    <span className="sd-me" title={email} style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- foto do Supabase Storage, tamanho pequeno
        <img src={url} alt="" className="size-full rounded-full object-cover" />
      ) : (
        email[0]?.toUpperCase() ?? "?"
      )}
    </span>
  );
}
