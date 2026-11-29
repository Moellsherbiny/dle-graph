
"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function sendMessage(
  recipientId: string,
  content: string,
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return {
        success: false,
        error: "غير مصرح",
      };
    }

    const senderId = session.user.id;
    const messageContent = content.trim();

    if (!messageContent) {
      return {
        success: false,
        error: "الرسالة فارغة",
      };
    }

    if (senderId === recipientId) {
      return {
        success: false,
        error: "لا يمكنك مراسلة نفسك",
      };
    }

    const recipient = await prisma.user.findUnique({
      where: { id: recipientId },
      select: {
        id: true,
        role: true,
      },
    });

    if (
      !recipient ||
      !["STUDENT", "TEACHER"].includes(recipient.role)
    ) {
      return {
        success: false,
        error: "المستخدم غير موجود",
      };
    }

    const conversationId = await prisma.$transaction(
      async (tx) => {
        const conversation = await tx.conversation.findFirst({
          where: {
            type: "GENERAL",
            participants: {
              some: { userId: senderId },
              every: {
                userId: {
                  in: [senderId, recipientId],
                },
              },
            },
            AND: [
              {
                participants: {
                  some: { userId: recipientId },
                },
              },
            ],
          },
          select: {
            id: true,
          },
        });

        const activeConversation =
          conversation ??
          (await tx.conversation.create({
            data: {
              type: "GENERAL",
              participants: {
                create: [
                  { userId: senderId },
                  { userId: recipientId },
                ],
              },
            },
            select: {
              id: true,
            },
          }));

        await tx.message.create({
          data: {
            conversationId: activeConversation.id,
            senderId,
            content: messageContent,
          },
        });

        return activeConversation.id;
      },
    );

    return {
      success: true,
      conversationId,
    };
  } catch (error) {
    console.error("SEND_MESSAGE_ERROR:", error);

    return {
      success: false,
      error: "حدث خطأ أثناء إرسال الرسالة",
    };
  }
}
