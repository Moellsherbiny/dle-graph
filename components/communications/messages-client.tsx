
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import {
  ArrowLeft,
  Comment,
  Persons,
  Magnifier,
} from "@gravity-ui/icons";

import { Button, Input, Label, SearchField } from "@heroui/react";

import NewConversationDialog from "./new-conversation-dialog";

/* =========================================
   Types
========================================= */

type ConversationType = "DIRECT" | "COURSE" | "LESSON" | "GENERAL";

type ConversationParticipant = {
  id: string;
  name: string | null;
  role: string;
};

type LastMessage = {
  id: string;
  content: string;
  senderId: string;
  createdAt: string;
};

export type ConversationItem = {
  id: string;
  type: ConversationType;
  lesson: {
    id: string;
    title: string;
    order: number;
  } | null;
  createdAt: string;
  participants: ConversationParticipant[];
  lastMessage: LastMessage | null;
  unread: boolean;
};

interface MessagesClientProps {
  conversations: ConversationItem[];
  basePath?: string;
}

/* =========================================
   Helpers
========================================= */

function isDirectConversation(conversation: ConversationItem) {
  // DIRECT is supported if it exists in the database.
  // GENERAL with one remaining participant is a private conversation,
  // because getConversations excludes the current user.
  return (
    conversation.type === "DIRECT" ||
    (conversation.type === "GENERAL" &&
      conversation.participants.length === 1)
  );
}

function getConversationName(conversation: ConversationItem) {
  if (isDirectConversation(conversation)) {
    return conversation.participants[0]?.name || "مستخدم";
  }

  switch (conversation.type) {
    case "GENERAL":
      return "المجموعة العامة";

    case "COURSE":
      return "مجموعة الكورس";

    case "LESSON":
      return conversation.lesson?.title || "مجموعة الدرس";

    default:
      return "مجموعة";
  }
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);

  if (parts.length === 1) {
    return parts[0]?.slice(0, 2).toUpperCase() || "؟";
  }

  return `${parts[0]?.[0] || ""}${
    parts[parts.length - 1]?.[0] || ""
  }`.toUpperCase();
}

function formatMessageDate(dateString: string) {
  const date = new Date(dateString);
  const now = new Date();

  const diff = now.getTime() - date.getTime();

  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) return "الآن";

  if (diff < hour) {
    return `منذ ${Math.floor(diff / minute)} د`;
  }

  if (diff < day) {
    return `منذ ${Math.floor(diff / hour)} س`;
  }

  if (diff < 2 * day) return "أمس";

  return new Intl.DateTimeFormat("ar-EG", {
    day: "numeric",
    month: "short",
  }).format(date);
}

function getMessagePreview(conversation: ConversationItem) {
  if (!conversation.lastMessage) {
    return "ابدأ المحادثة";
  }

  return conversation.lastMessage.content;
}

/* =========================================
   Conversation Card
========================================= */

function ConversationCard({
  conversation,
  basePath,
}: {
  conversation: ConversationItem;
  basePath: string;
}) {
  const isDirect = isDirectConversation(conversation);
  const name = getConversationName(conversation);
  const preview = getMessagePreview(conversation);

  return (
    <Link
      href={`${basePath}/${conversation.id}`}
      className="group flex items-center gap-4 rounded-xl border border-default-200 bg-background p-4 transition-all hover:border-default-300 hover:bg-default-50"
    >
      <div className="relative shrink-0">
        <div
          className={[
            "flex size-12 items-center justify-center rounded-full text-sm font-semibold",
            isDirect
              ? "bg-default-100 text-default-700"
              : "bg-accent/10 text-accent",
          ].join(" ")}
        >
          {isDirect ? (
            <span>{getInitials(name)}</span>
          ) : (
            <Persons className="size-5" />
          )}
        </div>

        {conversation.unread && (
          <span className="absolute -right-0.5 -top-0.5 size-3 rounded-full border-2 border-background bg-accent" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3">
          <h3
            className={[
              "truncate text-sm",
              conversation.unread
                ? "font-semibold text-foreground"
                : "font-medium text-foreground",
            ].join(" ")}
          >
            {name}
          </h3>

          {conversation.lastMessage && (
            <time
              dateTime={conversation.lastMessage.createdAt}
              className="shrink-0 text-xs text-default-400"
            >
              {formatMessageDate(conversation.lastMessage.createdAt)}
            </time>
          )}
        </div>

        <div className="mt-1 flex items-center justify-between gap-3">
          <p
            className={[
              "truncate text-sm",
              conversation.unread
                ? "text-default-600"
                : "text-default-400",
            ].join(" ")}
          >
            {preview}
          </p>

          {conversation.unread && (
            <span className="shrink-0 rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-medium text-accent">
              جديد
            </span>
          )}
        </div>

        {!isDirect && conversation.type === "LESSON" && conversation.lesson && (
          <p className="mt-1 text-xs text-default-400">
            الدرس {conversation.lesson.order}
          </p>
        )}
      </div>

      <ArrowLeft className="size-4 shrink-0 text-default-300 transition-transform group-hover:-translate-x-1 group-hover:text-default-500" />
    </Link>
  );
}

/* =========================================
   Empty Section
========================================= */

function EmptySection({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-dashed border-default-200 px-5 py-8 text-center">
      <p className="text-sm text-default-400">{message}</p>
    </div>
  );
}

/* =========================================
   Main Component
========================================= */

export default function MessagesClient({
  conversations,
  basePath = "/dashboard/messages",
}: MessagesClientProps) {
  const [search, setSearch] = useState("");

  const normalizedSearch = search.trim().toLowerCase();

  const filteredConversations = useMemo(() => {
    return conversations
      .filter((conversation) => {
        if (!normalizedSearch) return true;

        const name = getConversationName(conversation).toLowerCase();
        const message =
          conversation.lastMessage?.content?.toLowerCase() || "";

        return (
          name.includes(normalizedSearch) ||
          message.includes(normalizedSearch)
        );
      })
      .sort((a, b) => {
        const aDate = new Date(
          a.lastMessage?.createdAt || a.createdAt,
        ).getTime();

        const bDate = new Date(
          b.lastMessage?.createdAt || b.createdAt,
        ).getTime();

        return bDate - aDate;
      });
  }, [conversations, normalizedSearch]);

  const directConversations = filteredConversations.filter(
    isDirectConversation,
  );

  const groupConversations = filteredConversations.filter(
    (conversation) => !isDirectConversation(conversation),
  );

  const unreadCount = conversations.filter(
    (conversation) => conversation.unread,
  ).length;

  return (
    <main dir="rtl" className="mx-auto w-full px-4 py-8">
      {/* Header */}

      <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-default-400">
            <span>التواصل</span>
            <span>/</span>
            <span className="text-default-500">الرسائل</span>
          </div>

          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              الرسائل
            </h1>

            {unreadCount > 0 && (
              <span className="flex size-6 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
                {unreadCount}
              </span>
            )}
          </div>

          <p className="mt-2 text-sm text-default-500">
            جميع محادثاتك الفردية والجماعية في مكان واحد.
          </p>
        </div>

        <NewConversationDialog basePath={basePath} />
      </header>

      {/* Search */}

      <div className="mb-8">
        <SearchField
          value={search}
          onChange={setSearch}
          className="w-full"
        >
          <Label className="sr-only">البحث في المحادثات</Label>
          <Input placeholder="ابحث عن شخص أو مجموعة أو رسالة..." />
        </SearchField>
      </div>

      {/* Direct Conversations */}

      <section className="mb-10">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-default-100 text-default-600">
              <Comment className="size-4.5" />
            </div>

            <div>
              <h2 className="text-base font-semibold text-foreground">
                المحادثات الفردية
              </h2>
              <p className="mt-0.5 text-xs text-default-400">
                محادثاتك مع الأشخاص
              </p>
            </div>
          </div>

          <span className="text-xs text-default-400">
            {directConversations.length} محادثة
          </span>
        </div>

        {directConversations.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {directConversations.map((conversation) => (
              <ConversationCard
                key={conversation.id}
                conversation={conversation}
                basePath={basePath}
              />
            ))}
          </div>
        ) : (
          <EmptySection
            message={
              search.trim()
                ? "لا توجد محادثات فردية مطابقة للبحث."
                : "لا توجد محادثات فردية حتى الآن."
            }
          />
        )}
      </section>

      {/* Group Conversations */}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-accent/10 text-accent">
              <Persons className="size-4.5" />
            </div>

            <div>
              <h2 className="text-base font-semibold text-foreground">
                المجموعات
              </h2>
              <p className="mt-0.5 text-xs text-default-400">
                مجموعات الكورس والدرس
              </p>
            </div>
          </div>

          <span className="text-xs text-default-400">
            {groupConversations.length} مجموعة
          </span>
        </div>

        {groupConversations.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {groupConversations.map((conversation) => (
              <ConversationCard
                key={conversation.id}
                conversation={conversation}
                basePath={basePath}
              />
            ))}
          </div>
        ) : (
          <EmptySection
            message={
              search.trim()
                ? "لا توجد مجموعات مطابقة للبحث."
                : "لا توجد مجموعات حتى الآن."
            }
          />
        )}
      </section>
    </main>
  );
}
