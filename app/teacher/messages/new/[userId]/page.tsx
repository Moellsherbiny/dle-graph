import { redirect, notFound } from "next/navigation";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

import NewConversationClient from "@/components/communications/new-conversation-client";

interface NewConversationPageProps {
  params: Promise<{
    userId: string;
  }>;
}

export default async function NewConversationPage({
  params,
}: NewConversationPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (session.user.role !== "TEACHER") {
    redirect("/");
  }

  const { userId } = await params;
  const currentUserId = session.user.id;

  if (currentUserId === userId) {
    redirect("/teacher/messages");
  }

  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      id: true,
      name: true,
      role: true,
    },
  });

  if (!user || !["STUDENT", "TEACHER"].includes(user.role)) {
    notFound();
  }

  return (
    <NewConversationClient
      user={user}
      basePath="/teacher/messages"
    />
  );
}