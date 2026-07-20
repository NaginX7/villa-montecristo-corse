import { AdminNav } from '@/components/admin/AdminNav';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AdminNav />
      <main className="mx-auto max-w-container px-5 py-10 sm:px-8">{children}</main>
    </>
  );
}
