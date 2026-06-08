import { redirect } from "next/navigation";

export default function Page() {
  // Sign-ups are disabled for this application.
  // Redirect any users who try to access the sign-up page directly back to the sign-in page.
  redirect("/sign-in");
}
