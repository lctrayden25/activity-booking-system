import { logout } from "@/app/actions/auth";

export function LogoutButton() {
  return (
    <form action={logout}>
      <button className="btn-secondary px-3 py-1.5 text-sm" type="submit">
        Log out
      </button>
    </form>
  );
}
