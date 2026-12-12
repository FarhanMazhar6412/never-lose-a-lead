import { redirect } from "next/navigation";
import LoginForm from "@/components/LoginForm";
import { adminCredentials, isAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  const creds = adminCredentials();
  return (
    <section className="login-wrap">
      <LoginForm demoEmail={creds.email} demoPassword={creds.password} />
    </section>
  );
}
