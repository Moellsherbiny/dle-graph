import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function checkPreQuizGuard() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  // Get the PRE exam
  const preExam = await prisma.generalExam.findFirst({
    where: {
      type: "PRE",
    },
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
    },
  });

  // No PRE exam configured
  if (!preExam) return;

  // Check whether the student completed it
  const attempt = await prisma.generalExamAttempt.findFirst({
    where: {
      generalExamId: preExam.id,
      studentId: session.user.id,
      submittedAt: {
        not: null,
      },
    },
    select: {
      id: true,
    },
  });

  if (!attempt) {
    redirect(`/dashboard/general-exams/${preExam.id}`);
  }
}