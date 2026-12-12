import { redirect } from "next/navigation";
import Dashboard from "@/components/Dashboard";
import { isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  return <Dashboard />;
}
