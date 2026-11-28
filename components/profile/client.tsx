"use client";

import { useState } from "react";
import {
  Avatar,
  Button,
  Card,
  Label,
  Description,
  FieldError,
  InputGroup,
  TextField,
  Modal,
  toast,
} from "@heroui/react";

import {
  Person,
  Envelope,
  Smartphone,
  ShieldCheck,
  FloppyDisk,
  EyeClosed,
} from "@gravity-ui/icons";
import { changePassword } from "@/actions/settings/change-password";
import { Eye } from "lucide-react";

type ProfileUser = {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  image: string | null;
  role: "STUDENT" | "TEACHER" | "ADMIN";

  studentProfile: {
    preferSimplified: boolean;
    preferSplitIntoParts: boolean;
    preferGraphics: boolean;
    overallAverageScore: number;
    totalAttempts: number;
    strugglingFlag: boolean;
  } | null;
  isVerified: boolean;
};

type Props = {
  user: ProfileUser;
};

const roleLabels: Record<ProfileUser["role"], string> = {
  STUDENT: "طالب",
  TEACHER: "معلم",
  ADMIN: "مدير",
};

function getPasswordStrength(password: string) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const levels = [
    { label: "ضعيفة جدًا", className: "bg-danger-500" },
    { label: "ضعيفة", className: "bg-danger-400" },
    { label: "متوسطة", className: "bg-warning-400" },
    { label: "قوية", className: "bg-success-400" },
    { label: "قوية جدًا", className: "bg-success-600" },
  ];

  return { score, ...levels[score] };
}

export default function ProfileClient({ user }: Props) {
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [name, setName] = useState(user.name ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");

  const isNewPasswordTooShort =
    newPassword.length > 0 && newPassword.length < 8;
  const isConfirmMismatched =
    confirmPassword.length > 0 && confirmPassword !== newPassword;
  const passwordStrength = getPasswordStrength(newPassword);

  const resetPasswordFields = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.warning("أكمل جميع حقول كلمة المرور.");
      return;
    }

    if (newPassword.length < 8) {
      toast.warning("كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.danger("كلمتا المرور الجديدتان غير متطابقتين.");
      return;
    }

    try {
      setIsChangingPassword(true);

      const result = await changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });

      if (!result.success) {
        toast.danger(result.message);
        return;
      }

      toast.success("تم تغيير كلمة المرور بنجاح.");
      resetPasswordFields();
      setIsPasswordModalOpen(false);
    } catch (error) {
      console.error("Failed to change password:", error);
      toast.danger("حدث خطأ أثناء تغيير كلمة المرور. حاول مرة أخرى.");
    } finally {
      setIsChangingPassword(false);
    }
  };
  const profile = user.studentProfile;
  const isStudent = user.role === "STUDENT";

  const initials =
    user.name
      ?.trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "U";

  return (
    <div dir="rtl" className="mx-auto w-full max-w-5xl space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16 text-base">
            {user.image ? (
              <Avatar.Image
                src={user.image}
                alt={user.name ?? "صورة المستخدم"}
              />
            ) : null}
            <Avatar.Fallback>{initials}</Avatar.Fallback>
          </Avatar>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold text-foreground">
                {user.name || "مستخدم"}
              </h1>
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                {roleLabels[user.role]}
              </span>
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-default-500">
              <span className="flex items-center gap-1.5">
                <Envelope className="h-3.5 w-3.5" />
                {user.email}
              </span>
              <span
                className={`flex items-center gap-1.5 ${
                  user.isVerified ? "text-success-600" : "text-default-400"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {user.isVerified ? "بريد موثّق" : "بريد غير موثّق"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {profile?.strugglingFlag ? (
        <div className="rounded-2xl border border-warning-200 bg-warning-50 px-4 py-3 text-sm text-warning-700">
          يقترح النظام تقديم دعم تعليمي إضافي بناءً على أدائك الأخير.
        </div>
      ) : null}

      {/* Content */}
      <div
        className="grid gap-6"
      >
        {/* Personal information */}
        <Card
          variant="secondary"
          className={isStudent && profile ? "lg:col-span-3" : ""}
        >
          <Card.Header>
            <Card.Title>المعلومات الشخصية</Card.Title>
            <Card.Description>بيانات الحساب الأساسية</Card.Description>
          </Card.Header>

          <Card.Content className="space-y-4">
            <TextField>
              <Label>الاسم</Label>
              <InputGroup>
                <InputGroup.Prefix>
                  <Person className="h-4 w-4 text-default-400" />
                </InputGroup.Prefix>
                <InputGroup.Input
                  placeholder="أدخل اسمك"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </InputGroup>
            </TextField>

            <TextField isReadOnly>
              <Label>البريد الإلكتروني</Label>
              <InputGroup>
                <InputGroup.Prefix>
                  <Envelope className="h-4 w-4 text-default-400" />
                </InputGroup.Prefix>
                <InputGroup.Input type="email" value={user.email} />
              </InputGroup>
            </TextField>

            <TextField>
              <Label>رقم الهاتف</Label>
              <InputGroup>
                <InputGroup.Prefix>
                  <Smartphone className="h-4 w-4 text-default-400" />
                </InputGroup.Prefix>
                <InputGroup.Input
                  type="tel"
                  placeholder="01xxxxxxxxx"
                  value={phone}
                  className="placeholder:text-default-400 px-4"
                  onChange={(event) => setPhone(event.target.value)}
                />
              </InputGroup>
            </TextField>
          </Card.Content>

          <Card.Footer>
            <Button variant="primary">
              <FloppyDisk className="h-4 w-4" />
              حفظ التغييرات
            </Button>
          </Card.Footer>
        </Card>
      </div>
      <Card variant="transparent">
        <Card.Content className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-default-100 text-default-500">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="font-medium text-foreground">الأمان وكلمة المرور</p>
              <p className="text-sm text-default-500">
                قم بتغيير كلمة المرور الخاصة بحسابك للحفاظ على أمانه
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            onPress={() => setIsPasswordModalOpen(true)}
          >
            تغيير كلمة المرور
          </Button>
        </Card.Content>
      </Card>

      {/* Password modal */}
      <Modal isOpen={isPasswordModalOpen} onOpenChange={setIsPasswordModalOpen}>
        <Modal.Backdrop>
          <Modal.Container>
            <Modal.Dialog>
              <Modal.CloseTrigger />

              <Modal.Header>
                <Modal.Heading>تغيير كلمة المرور</Modal.Heading>
              </Modal.Header>

              <Modal.Body>
                <div className="flex flex-col gap-5">
                  <TextField>
                    <Label>كلمة المرور الحالية</Label>
                    <InputGroup>
                      <InputGroup.Input
                        type={showCurrentPassword ? "text" : "password"}
                        value={currentPassword}
                        onChange={(event) =>
                          setCurrentPassword(event.target.value)
                        }
                        placeholder="أدخل كلمة المرور الحالية"
                        autoComplete="current-password"
                      />
                      <InputGroup.Suffix>
                        <Button
                          variant="ghost"
                          isIconOnly
                          size="sm"
                          onPress={() => setShowCurrentPassword((v) => !v)}
                          aria-label={
                            showCurrentPassword
                              ? "إخفاء كلمة المرور"
                              : "إظهار كلمة المرور"
                          }
                        >
                          {showCurrentPassword ? (
                            <EyeClosed className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                      </InputGroup.Suffix>
                    </InputGroup>
                  </TextField>

                  <TextField isInvalid={isNewPasswordTooShort}>
                    <Label>كلمة المرور الجديدة</Label>
                    <InputGroup>
                      <InputGroup.Input
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                        placeholder="أدخل كلمة المرور الجديدة"
                        autoComplete="new-password"
                      />
                      <InputGroup.Suffix>
                        <Button
                          variant="ghost"
                          isIconOnly
                          size="sm"
                          onPress={() => setShowNewPassword((v) => !v)}
                          aria-label={
                            showNewPassword
                              ? "إخفاء كلمة المرور"
                              : "إظهار كلمة المرور"
                          }
                        >
                          {showNewPassword ? (
                            <EyeClosed className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                      </InputGroup.Suffix>
                    </InputGroup>

                    {newPassword.length > 0 ? (
                      <div className="flex items-center gap-2 pt-1.5">
                        <div className="flex flex-1 gap-1">
                          {[0, 1, 2, 3].map((segment) => (
                            <span
                              key={segment}
                              className={`h-1 flex-1 rounded-full transition-colors ${
                                segment < passwordStrength.score
                                  ? passwordStrength.className
                                  : "bg-default-200"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-default-500">
                          {passwordStrength.label}
                        </span>
                      </div>
                    ) : null}

                    {isNewPasswordTooShort ? (
                      <FieldError>
                        كلمة المرور يجب أن تكون 8 أحرف على الأقل
                      </FieldError>
                    ) : (
                      <Description>يجب أن تكون 8 أحرف على الأقل</Description>
                    )}
                  </TextField>

                  <TextField isInvalid={isConfirmMismatched}>
                    <Label>تأكيد كلمة المرور الجديدة</Label>
                    <InputGroup>
                      <InputGroup.Input
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(event) =>
                          setConfirmPassword(event.target.value)
                        }
                        placeholder="أعد إدخال كلمة المرور الجديدة"
                        autoComplete="new-password"
                      />
                      <InputGroup.Suffix>
                        <Button
                          variant="ghost"
                          isIconOnly
                          size="sm"
                          onPress={() => setShowConfirmPassword((v) => !v)}
                          aria-label={
                            showConfirmPassword
                              ? "إخفاء كلمة المرور"
                              : "إظهار كلمة المرور"
                          }
                        >
                          {showConfirmPassword ? (
                            <EyeClosed className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                      </InputGroup.Suffix>
                    </InputGroup>

                    {isConfirmMismatched ? (
                      <FieldError>كلمتا المرور غير متطابقتين</FieldError>
                    ) : null}
                  </TextField>
                </div>
              </Modal.Body>

              <Modal.Footer>
                <Button
                  variant="secondary"
                  isDisabled={isChangingPassword}
                  onPress={() => setIsPasswordModalOpen(false)}
                >
                  إلغاء
                </Button>

                <Button
                  variant="primary"
                  isPending={isChangingPassword}
                  onPress={handleChangePassword}
                >
                  {({ isPending }) =>
                    isPending ? "جاري الحفظ..." : "حفظ كلمة المرور"
                  }
                </Button>
              </Modal.Footer>
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    </div>
  );
}
