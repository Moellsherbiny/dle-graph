"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Comment, Magnifier, Person, ArrowLeft } from "@gravity-ui/icons";

import { Button, Input, Modal } from "@heroui/react";

import { getAvailableUsers } from "@/actions/communication/get-users";

/* =========================================
   Types
========================================= */

type AvailableUser = {
  id: string;
  name: string | null;
  role: "STUDENT" | "TEACHER" | "ADMIN";
};

interface NewConversationDialogProps {
  basePath?: string;
}

/* =========================================
   Helpers
========================================= */

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);

  if (parts.length === 1) {
    return parts[0]?.slice(0, 2).toUpperCase() || "؟";
  }

  return `${parts[0]?.[0] || ""}${
    parts[parts.length - 1]?.[0] || ""
  }`.toUpperCase();
}

function getRoleLabel(role: AvailableUser["role"]) {
  if (role === "TEACHER") return "مدرس";
  if (role === "STUDENT") return "طالب";
  return "مدير";
}

const ROLE_ORDER: AvailableUser["role"][] = ["TEACHER", "STUDENT", "ADMIN"];

const ROLE_GROUP_LABEL: Record<AvailableUser["role"], string> = {
  TEACHER: "المدرسون",
  STUDENT: "الطلاب",
  ADMIN: "الإدارة",
};

/* =========================================
   Component
========================================= */

export default function NewConversationDialog({
  basePath = "/dashboard/messages",
}: NewConversationDialogProps) {
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [users, setUsers] = useState<AvailableUser[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [navigatingId, setNavigatingId] = useState<string | null>(null);

  /* =========================================
     Open / Close
  ========================================= */

  const handleOpenChange = async (open: boolean) => {
    setIsOpen(open);

    if (!open) {
      setSearch("");
      setNavigatingId(null);
      return;
    }

    setLoading(true);

    try {
      const result = await getAvailableUsers();

      if (result.success) {
        setUsers(result.users);
      } else {
        setUsers([]);
        console.error(result.error);
      }
    } catch (error) {
      console.error("LOAD_USERS_ERROR:", error);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  /* =========================================
     Filtering
  ========================================= */

  const filteredUsers = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return users;

    return users.filter((user) => {
      const name = user.name?.toLowerCase() ?? "";
      return name.includes(value);
    });
  }, [users, search]);

  /* =========================================
     Grouping
  ========================================= */

  const groupedUsers = useMemo(() => {
    return ROLE_ORDER.map((role) => ({
      role,
      users: filteredUsers.filter((user) => user.role === role),
    })).filter((group) => group.users.length > 0);
  }, [filteredUsers]);

  const showGroupLabels = groupedUsers.length > 1;

  /* =========================================
     Navigation
  ========================================= */

  const handleSelectUser = (userId: string) => {
    setNavigatingId(userId);
    router.push(`${basePath}/new/${userId}`);
  };

  /* =========================================
     Render
  ========================================= */

  return (
    <>
      <Button variant="primary" onPress={() => handleOpenChange(true)}>
        <Comment className="size-4" />
        محادثة جديدة
      </Button>

      <Modal.Backdrop
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
        isDismissable={navigatingId === null}
        variant="blur"
        className="p-3"
      >
        <Modal.Container
          placement="center"
          size="lg"
          className="w-full max-w-[620px]"
        >
          <Modal.Dialog className="max-h-[85dvh] overflow-hidden rounded-2xl">
            {/* Header */}

            <Modal.Header className="border-b border-default-200 px-6 py-5">
              <div className="flex w-full items-center gap-4">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent/10 text-accent">
                  <Comment className="size-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <Modal.Heading className="text-lg font-semibold">
                    محادثة جديدة
                  </Modal.Heading>

                  <p className="mt-1 text-sm text-default-500">
                    اختر الشخص الذي تريد بدء المحادثة معه.
                  </p>
                </div>
              </div>
            </Modal.Header>

            {/* Body */}

            <Modal.Body className="flex min-h-0 flex-1 flex-col gap-4 overflow-hidden px-6 py-5">
              {/* Fixed Search */}

              <div className="shrink-0">
                <div className="relative">
                  <Magnifier className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-default-400" />

                  <Input
                    fullWidth
                    variant="secondary"
                    aria-label="البحث عن مستخدم"
                    placeholder="ابحث عن اسم..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="pr-10"
                  />
                </div>

                {!loading && (
                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-xs text-default-500">
                      {search.trim() ? "نتائج البحث" : "المستخدمون المتاحون"}
                    </p>

                    <span className="text-xs tabular-nums text-default-400">
                      {filteredUsers.length} مستخدم
                    </span>
                  </div>
                )}
              </div>

              {/* Scrollable Users Only */}

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
                {loading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-3 rounded-xl border border-default-100 p-3"
                      >
                        <div className="size-11 shrink-0 animate-pulse rounded-xl bg-default-100" />
                        <div className="flex-1 space-y-2">
                          <div className="h-3 w-32 animate-pulse rounded-full bg-default-100" />
                          <div className="h-2.5 w-16 animate-pulse rounded-full bg-default-100" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <div className="flex min-h-56 flex-col items-center justify-center gap-3 text-center">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-default-100 text-default-400">
                      {search ? (
                        <Magnifier className="size-6" />
                      ) : (
                        <Person className="size-6" />
                      )}
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {search
                          ? "لا يوجد مستخدم مطابق للبحث"
                          : "لا يوجد مستخدمون متاحون"}
                      </p>
                      <p className="mt-1 text-xs text-default-400">
                        {search
                          ? "جرّب البحث باستخدام اسم مختلف."
                          : "لم يتم العثور على مستخدمين آخرين."}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {groupedUsers.map((group) => (
                      <section key={group.role}>
                        <div className="mb-2 flex items-center gap-2">
                          <h3 className="text-xs font-semibold text-default-500">
                            {ROLE_GROUP_LABEL[group.role]}
                          </h3>
                          <span className="rounded-md bg-default-100 px-1.5 py-0.5 text-[10px] font-medium text-default-500">
                            {group.users.length}
                          </span>
                          <div className="h-px flex-1 bg-default-100" />
                        </div>

                        <div className="space-y-1.5">
                          {group.users.map((user) => {
                            const isNavigating = navigatingId === user.id;

                            return (
                              <button
                                key={user.id}
                                type="button"
                                disabled={navigatingId !== null}
                                onClick={() => handleSelectUser(user.id)}
                                className="group flex w-full items-center gap-3 rounded-xl border border-transparent p-3 text-right transition-all hover:border-default-200 hover:bg-default-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <div
                                  className={[
                                    "flex size-11 shrink-0 items-center justify-center rounded-xl text-sm font-semibold",
                                    user.role === "TEACHER"
                                      ? "bg-accent/10 text-accent"
                                      : "bg-default-100 text-default-600",
                                  ].join(" ")}
                                >
                                  {getInitials(user.name || "مستخدم")}
                                </div>

                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-medium text-foreground">
                                    {user.name || "مستخدم"}
                                  </p>
                                  <p className="mt-1 text-xs text-default-400">
                                    {getRoleLabel(user.role)}
                                  </p>
                                </div>

                                {isNavigating ? (
                                  <span className="size-4 shrink-0 animate-spin rounded-full border-2 border-default-300 border-t-accent" />
                                ) : (
                                  <ArrowLeft className="size-4 shrink-0 text-default-300 opacity-0 transition-all group-hover:-translate-x-1 group-hover:text-default-500 group-hover:opacity-100" />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </section>
                    ))}
                  </div>
                )}
              </div>
            </Modal.Body>

            {/* Footer */}

            <Modal.Footer className="border-t border-default-200 px-6 py-4">
              <div className="flex w-full items-center justify-between gap-3">
                <p className="text-xs text-default-400">
                  اختر مستخدمًا لبدء محادثة خاصة.
                </p>

                <Button
                  variant="secondary"
                  onPress={() => handleOpenChange(false)}
                  isDisabled={navigatingId !== null}
                >
                  إغلاق
                </Button>
              </div>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </>
  );
}
