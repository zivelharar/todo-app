import Link from "next/link";
import ResetPasswordForm from "@/components/ResetPasswordForm";

type Props = { searchParams: Promise<{ token?: string }> };

export default async function ResetPasswordPage({ searchParams }: Props) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <main className="container narrow">
        <h1>הקישור לא תקין</h1>
        <p className="muted">
          <Link href="/forgot-password" className="link">בקש קישור חדש לאיפוס</Link>
        </p>
      </main>
    );
  }

  return <ResetPasswordForm token={token} />;
}