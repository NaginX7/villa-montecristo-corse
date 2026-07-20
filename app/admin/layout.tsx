import type { Metadata } from 'next';

// Le backoffice ne doit jamais être indexé, même une fois le site ouvert à Google.
export const metadata: Metadata = {
  title: 'Administration · Villa Monte-Cristo',
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen bg-sand">{children}</div>;
}
