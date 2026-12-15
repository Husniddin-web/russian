import type { Metadata } from "next";
import { UsersManager } from "@/features/admin/users/users-manager";

export const metadata: Metadata = { title: "Foydalanuvchilar — admin" };

export default function Page() {
  return <UsersManager />;
}
