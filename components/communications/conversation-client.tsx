
"use client";

import {
  FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  ArrowRight,
  PaperPlane,
  Persons,
} from "@gravity-ui/icons";

import { Button, Input } from "@heroui/react";

import { sendConversationMessage } from "@/actions/communication/send-conversation-message";

/* =========================================
   Types
========================================= */

type ConversationType =
  | "DIRECT"
  | "COURSE"
  | "LESSON"
  | "GENERAL";

interface Participant {
  id: string;
  name: string | null;
  role: string;
}

interface MessageItem {
  id: string;
  content: string;
  senderId: string;
  createdAt: string;
  sender: {
    id: string;
    name: string | null;
    role: string;
  };
}

interface LessonInfo {
  id: string;
  title: string;
  order: number;
}

interface ConversationData {
  id: string;
  type: ConversationType;
  lesson: LessonInfo | null;
  participants: Participant[];
  messages: MessageItem[];
  currentUserId: string;
  lastReadAt: string | null;
}

interface ConversationClientProps {
  conversation: ConversationData;
  basePath?: string;
}

/* =========================================
   Helpers
========================================= */

function getInitials(name: string | null) {
  if (!name?.trim()) return "?";

  const parts = name.trim().split(/\s+/);

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0] ?? ""}${
    parts[parts.length - 1][0] ?? ""
  }`.toUpperCase();
}

function formatTime(dateString: string) {
  return new Intl.DateTimeFormat("ar-EG", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(dateString));
}

function formatDate(dateString: string) {
  return new Intl.DateTimeFormat("ar-EG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(dateString));
}

function getOtherParticipant(
  conversation: ConversationData,
) {
  return conversation.participants.find(
    (participant) =>
      participant.id !== conversation.currentUserId,
  );
}

/* =========================================
   Component
========================================= */

export default function ConversationClient({
  conversation,
  basePath = "/dashboard/messages",
}: ConversationClientProps) {
  const router = useRouter();

  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);

  const otherParticipant = useMemo(
    () => getOtherParticipant(conversation),
    [conversation],
  );

  // محادثة GENERAL بطرفين فقط تعتبر محادثة فردية.
  const isDirect =
    conversation.type === "DIRECT" ||
    (conversation.type === "GENERAL" &&
      conversation.participants.length === 2);

  const isGroup = !isDirect;

  const title = useMemo(() => {
    if (isDirect) {
      return otherParticipant?.name || "محادثة";
    }

    switch (conversation.type) {
      case "COURSE":
        return "مجموعة الكورس";

      case "LESSON":
        return conversation.lesson?.title || "مجموعة الدرس";

      case "GENERAL":
        return "المجموعة العامة";

      default:
        return "محادثة";
    }
  }, [conversation, isDirect, otherParticipant]);

  const subtitle = useMemo(() => {
    if (isDirect) {
      return otherParticipant?.role === "TEACHER"
        ? "مدرس"
        : otherParticipant?.role === "STUDENT"
          ? "طالب"
          : "محادثة خاصة";
    }

    if (conversation.type === "LESSON") {
      return conversation.lesson
        ? `الدرس ${conversation.lesson.order}`
        : "مجموعة الدرس";
    }

    if (conversation.type === "COURSE") {
      return `${conversation.participants.length} أعضاء في المجموعة`;
    }

    return `${conversation.participants.length} أعضاء`;
  }, [conversation, isDirect, otherParticipant]);

  const lessonBasePath = basePath.startsWith("/teacher")
    ? "/teacher/lessons"
    : "/dashboard/lessons";

  /* =========================================
     Scroll to Latest Message
  ========================================= */

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [conversation.messages.length]);

  /* =========================================
     Send Message
  ========================================= */

  const handleSend = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    const content = message.trim();

    if (!content || isSending) return;

    setIsSending(true);
    setError("");

    try {
      const result = await sendConversationMessage(
        conversation.id,
        content,
      );

      if (!result.success) {
        setError(result.error ?? "");
        return;
      }

      setMessage("");

      router.refresh();
    } catch (err) {
      console.error("SEND_MESSAGE_ERROR:", err);

      setError("تعذر إرسال الرسالة. تحقق من اتصالك وحاول مرة أخرى.");
    } finally {
      setIsSending(false);
    }
  };

  /* =========================================
     Render
  ========================================= */

  return (
    <div
      dir="rtl"
      className="mx-auto flex h-[calc(100vh-120px)] min-h-[560px] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border border-default-200 bg-background shadow-sm"
    >
      {/* =====================================
          Header
      ===================================== */}

      <header className="relative flex shrink-0 items-center justify-between gap-3 border-b border-default-200 bg-background/95 px-4 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href={basePath}
            aria-label="العودة للمحادثات"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl text-default-500 transition-colors hover:bg-default-100 hover:text-foreground"
          >
            <ArrowRight className="size-5" />
          </Link>

          {/* Avatar */}

          <div
            className={[
              "flex size-11 shrink-0 items-center justify-center rounded-2xl",
              isGroup
                ? "bg-accent/10 text-accent"
                : "bg-default-100 text-default-700",
            ].join(" ")}
          >
            {isGroup ? (
              <Persons className="size-5" />
            ) : (
              <span className="text-sm font-bold">
                {getInitials(otherParticipant?.name ?? null)}
              </span>
            )}
          </div>

          {/* Info */}

          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold text-foreground sm:text-base">
              {title}
            </h1>

            <p className="mt-0.5 truncate text-xs text-default-500">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <span className="rounded-full bg-default-100 px-3 py-1.5 text-xs font-medium text-default-500">
            {isDirect ? "محادثة فردية" : "محادثة جماعية"}
          </span>
        </div>
      </header>

      {/* =====================================
          Lesson Shortcut
      ===================================== */}

      {conversation.type === "LESSON" &&
        conversation.lesson && (
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-default-200 bg-default-50/70 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <p className="text-[11px] font-medium text-default-400">
                المحادثة مرتبطة بالدرس
              </p>

              <p className="mt-0.5 truncate text-sm font-semibold text-foreground">
                {conversation.lesson.title}
              </p>
            </div>

            <Link
              href={`${lessonBasePath}/${conversation.lesson.id}`}
              className="shrink-0 rounded-xl border border-default-200 bg-background px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-default-100"
            >
              فتح الدرس
            </Link>
          </div>
        )}

      {/* =====================================
          Messages Area
      ===================================== */}

      <main className="flex-1 overflow-y-auto bg-default-50/40 px-3 py-5 sm:px-6 sm:py-6">
        {conversation.messages.length === 0 ? (
          <div className="flex h-full min-h-64 items-center justify-center">
            <div className="max-w-sm text-center">
              <div
                className={[
                  "mx-auto mb-5 flex size-16 items-center justify-center rounded-3xl",
                  isGroup
                    ? "bg-accent/10 text-accent"
                    : "bg-default-100 text-default-600",
                ].join(" ")}
              >
                {isGroup ? (
                  <Persons className="size-7" />
                ) : (
                  <span className="text-xl font-bold">
                    {getInitials(otherParticipant?.name ?? null)}
                  </span>
                )}
              </div>

              <h2 className="text-lg font-bold text-foreground">
                ابدأ المحادثة
              </h2>

              <p className="mt-2 text-sm leading-7 text-default-500">
                لا توجد رسائل حتى الآن.
                <br />
                أرسل أول رسالة وابدأ التواصل.
              </p>
            </div>
          </div>
        ) : (
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-3">
            {conversation.messages.map((item, index) => {
              const isMine =
                item.senderId === conversation.currentUserId;

              const previousMessage =
                conversation.messages[index - 1];

              const showDate =
                !previousMessage ||
                new Date(previousMessage.createdAt).toDateString() !==
                  new Date(item.createdAt).toDateString();

              return (
                <div key={item.id}>
                  {/* Date Separator */}

                  {showDate && (
                    <div className="my-5 flex items-center gap-3">
                      <div className="h-px flex-1 bg-default-200" />

                      <span className="rounded-full border border-default-200 bg-background px-3 py-1 text-[11px] font-medium text-default-500">
                        {formatDate(item.createdAt)}
                      </span>

                      <div className="h-px flex-1 bg-default-200" />
                    </div>
                  )}

                  {/* Message */}

                  <div
                    className={[
                      "flex w-full items-end gap-2.5",
                      isMine ? "justify-start" : "justify-end",
                    ].join(" ")}
                  >
                    {/* Other User Avatar */}

                    {!isMine && (
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-default-200 text-[10px] font-bold text-default-600">
                        {getInitials(item.sender.name)}
                      </div>
                    )}

                    <div
                      className={[
                        "flex max-w-[88%] flex-col sm:max-w-[72%]",
                        isMine ? "items-start" : "items-end",
                      ].join(" ")}
                    >
                      {/* Sender */}

                      {isGroup && !isMine && (
                        <span className="mb-1.5 px-1 text-[11px] font-semibold text-default-500">
                          {item.sender.name || "مستخدم"}
                        </span>
                      )}

                      {/* Bubble */}

                      <div
                        className={[
                          "rounded-2xl px-4 py-3 shadow-sm",
                          isMine
                            ? "rounded-tr-md bg-accent text-white"
                            : "rounded-tl-md border border-default-200 bg-background text-foreground",
                        ].join(" ")}
                      >
                        <p className="whitespace-pre-wrap break-words text-sm leading-7">
                          {item.content}
                        </p>
                      </div>

                      {/* Time */}

                      <span className="mt-1.5 px-1 text-[10px] text-default-400">
                        {formatTime(item.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}

            <div ref={bottomRef} />
          </div>
        )}
      </main>

      {/* =====================================
          Composer
      ===================================== */}

      <footer className="shrink-0 border-t border-default-200 bg-background p-3 sm:p-4">
        <div className="mx-auto w-full max-w-4xl">
          {/* Error */}

          {error && (
            <div
              role="alert"
              className="mb-3 flex items-start justify-between gap-3 rounded-xl border border-danger-200 bg-danger-50 px-3 py-2.5 text-sm text-danger"
            >
              <p>{error}</p>

              <button
                type="button"
                onClick={() => setError("")}
                className="shrink-0 font-semibold"
                aria-label="إغلاق رسالة الخطأ"
              >
                ×
              </button>
            </div>
          )}

          <form
            onSubmit={handleSend}
            className="flex items-end gap-2 rounded-2xl border border-default-200 bg-default-50/70 p-2 transition-colors focus-within:border-accent"
          >
            {/* Input */}

            <Input
              fullWidth
              variant="secondary"
              aria-label="اكتب رسالتك"
              placeholder="اكتب رسالتك هنا..."
              value={message}
              onChange={(event) => {
                setMessage(event.target.value);

                if (error) {
                  setError("");
                }
              }}
              disabled={isSending}
              className="min-w-0 flex-1"
            />

            {/* Send */}

            <Button
              type="submit"
              variant="primary"
              isIconOnly
              aria-label="إرسال الرسالة"
              isDisabled={!message.trim() || isSending}
              className="size-10 shrink-0 rounded-xl"
            >
              {isSending ? (
                <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              ) : (
                <PaperPlane className="size-5" />
              )}
            </Button>
          </form>

          <div className="mt-2 flex items-center justify-between px-1">
            <p className="text-[11px] text-default-400">
              اضغط Enter لإرسال الرسالة
            </p>

            <p className="text-[11px] text-default-400">
              تواصل باحترام
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
