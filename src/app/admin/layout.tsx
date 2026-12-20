import { AdminNav } from "@/components/AdminNav";

// Each page checks for the admin role itself; layouts don't re-run on every navigation.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AdminNav />
      {children}
    </>
  );
}
