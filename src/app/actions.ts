"use server";

import { redirect } from "next/navigation";
import { deleteSession } from "@/lib/session";

// Use case diagram: NOT on the diagram (Log out)
/** Log out and go back to the login page. */
export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/login");
}
