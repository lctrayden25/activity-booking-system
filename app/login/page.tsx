import { LoginForm } from "@/app/components/login-form";
import { loginClient } from "@/app/actions/auth";

export default function ClientLoginPage() {
  return (
    <LoginForm
      action={loginClient}
      title="Client login"
      subtitle="Sign in to view activities and manage your bookings."
      alternateHref="/staff/login"
      alternateLabel="Staff login"
    />
  );
}
