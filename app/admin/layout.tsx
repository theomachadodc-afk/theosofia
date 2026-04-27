// Layout-raiz do /admin. Não impõe auth — quem faz isso é o middleware
// (que redireciona para /admin/login) e o layout (authed).
// Aqui só damos um wrapper consistente para a área administrativa.

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
