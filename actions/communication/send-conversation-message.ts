
"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function sendConversationMessage(
  conversationId: string,
  content: string,
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return {
        success: false,
        error: "يجب تسجيل الدخول لإرسال الرسائل",
      };
    }

    const userId = session.user.id;
    const messageContent = content.trim();

    if (!messageContent) {
      return {
        success: false,
        error: "اكتب رسالة أولاً",
      };
    }

    const result = await prisma.$transaction(async (tx) => {
      const conversation = await tx.conversation.findFirst({
        where: {
          id: conversationId,
          participants: {
            some: {
              userId,
            },
          },
        },
        select: {
          id: true,
        },
      });

      if (!conversation) {
        return null;
      }

      const message = await tx.message.create({
        data: {
          conversationId,
          senderId: userId,
          content: messageContent,
        },
        select: {
          id: true,
          content: true,
          senderId: true,
          createdAt: true,
          sender: {
            select: {
              id: true,
              name: true,
              role: true,
            },
          },
        },
      });

      await tx.conversationParticipant.updateMany({
        where: {
          conversationId,
          userId,
        },
        data: {
          lastReadAt: message.createdAt,
        },
      });

      return message;
    });

    if (!result) {
      return {
        success: false,
        error: "المحادثة غير موجودة أو ليس لديك صلاحية الوصول إليها",
      };
    }

    return {
      success: true,
      message: {
        ...result,
        createdAt: result.createdAt.toISOString(),
      },
    };
  } catch (error) {
    console.error("SEND_CONVERSATION_MESSAGE_ERROR:", error);

    return {
      success: false,
      error: "حدث خطأ أثناء إرسال الرسالة. حاول مرة أخرى",
    };
  }
}
