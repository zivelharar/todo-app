import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import TodoApp from "@/components/TodoApp";

export const dynamic = "force-dynamic";

// The main page: only signed-in users get here, everyone else goes to /login
export default async function Home() {
  const session = await getSession();
  if (!session) redirect("/login");
  return <TodoApp email={session.email} />;
}