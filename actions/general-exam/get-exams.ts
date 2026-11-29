"use server";

import { prisma } from "@/lib/prisma";
import { GeneralExamType } from "@/generated/prisma/client";

export async function getGeneralExamsAction() {
  try {
    const exams = await prisma.generalExam.findMany({
      include: {
        questions: {
          include: {
            options: true,
          },
          orderBy: {
            createdAt: "asc",
          },
        },
        _count: {
          select: {
            attempts: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return {
      success: true,
      data: exams,
    };
  } catch (error) {
    console.error("Failed to fetch general exams:", error);

    return {
      success: false,
      error: "Failed to fetch exams",
    };
  }
}

export async function getGeneralExamsByTypeAction(
  type: GeneralExamType
) {
  return prisma.generalExam.findMany({
    where: { type },
    include: {
      questions: {
        include: {
          options: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}