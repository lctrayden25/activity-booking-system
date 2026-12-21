import { LoginForm } from "@/app/components/login-form";
import { loginStaff } from "@/app/actions/auth";

export default function StaffLoginPage() {
  return (
    <LoginForm
      action={loginStaff}
      title="Staff login"
      subtitle="Sign in to manage activities and book on behalf of clients."
      alternateHref="/login"
      alternateLabel="Client login"
    />
  );
}
