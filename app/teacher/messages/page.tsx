
import { auth } from "@/auth";
import { redirect } from "next/navigation";

import MessagesClient from "@/components/communications/messages-client";
import { getConversations } from "@/actions/communication/conversations";

export default async function TeacherMessagesPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (session.user.role !== "TEACHER") {
    redirect("/");
  }

  const result = await getConversations();

  return (
    <MessagesClient
      conversations={result.success ? result.conversations : []}
      basePath="/teacher/messages"
    />
  );
}
