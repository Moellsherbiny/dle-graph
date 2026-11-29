
import {
  House,
  BookOpen,
  ChartColumn,
  Person,
  Persons,
  Comment,
} from "@gravity-ui/icons";

export interface NavItem {
  label: string;
  href: string;
  icon: typeof House;
  description?: string;
}

export type UserRole = "STUDENT" | "TEACHER" | "ADMIN";

/* =========================================
   Student
========================================= */

export const studentMainNavItems: NavItem[] = [
  {
    label: "لوحة التحكم",
    href: "/dashboard",
    icon: House,
    description: "نظرة عامة على نشاطك وتقدمك",
  },
  {
    label: "الدروس",
    href: "/dashboard/lessons",
    icon: BookOpen,
    description: "الوصول إلى الدروس ومتابعة مسار التعلم",
  },
  {
    label: "تقدمي",
    href: "/dashboard/progress",
    icon: ChartColumn,
    description: "متابعة تقدمك ونتائجك التعليمية",
  },
];

/* =========================================
   Teacher
========================================= */

export const teacherMainNavItems: NavItem[] = [
  {
    label: "لوحة التحكم",
    href: "/teacher",
    icon: House,
    description: "نظرة عامة على المقرر وأداء الطلاب",
  },
  {
    label: "الدروس",
    href: "/teacher/lessons",
    icon: BookOpen,
    description: "إدارة محتوى الدروس",
  },
  {
    label: "الطلاب",
    href: "/teacher/students",
    icon: Persons,
    description: "متابعة الطلاب المسجلين وأدائهم",
  },
  {
    label: "التقدم والنتائج",
    href: "/teacher/progress",
    icon: ChartColumn,
    description: "تحليل تقدم الطلاب ونتائجهم",
  },
];

/* =========================================
   Communication
========================================= */

export const studentCommunicationNavItems: NavItem[] = [
  {
    label: "الرسائل",
    href: "/dashboard/messages",
    icon: Comment,
    description: "عرض وإدارة جميع محادثاتك",
  },
];

export const teacherCommunicationNavItems: NavItem[] = [
  {
    label: "الرسائل",
    href: "/teacher/messages",
    icon: Comment,
    description: "التواصل مع الطلاب وإدارة المحادثات",
  },
];

/* =========================================
   Account
========================================= */

export const studentAccountNavItems: NavItem[] = [
  {
    label: "الملف الشخصي",
    href: "/dashboard/profile",
    icon: Person,
    description: "عرض وتعديل بياناتك الشخصية",
  },
];

export const teacherAccountNavItems: NavItem[] = [
  {
    label: "الملف الشخصي",
    href: "/teacher/profile",
    icon: Person,
    description: "عرض وتعديل بياناتك الشخصية",
  },
];

/* =========================================
   Navigation by role
========================================= */

export function getNavItems(role: UserRole) {
  switch (role) {
    case "TEACHER":
      return {
        main: teacherMainNavItems,
        communication: teacherCommunicationNavItems,
        account: teacherAccountNavItems,
      };

    case "ADMIN":
      return {
        main: teacherMainNavItems,
        communication: teacherCommunicationNavItems,
        account: teacherAccountNavItems
      };

    case "STUDENT":
    default:
      return {
        main: studentMainNavItems,
        communication: studentCommunicationNavItems,
        account: studentAccountNavItems,
      };
  }
}

/* =========================================
   Page Meta
========================================= */

const allNavItems = [
  ...studentMainNavItems,
  ...teacherMainNavItems,
  ...studentCommunicationNavItems,
  ...teacherCommunicationNavItems,
  ...teacherAccountNavItems,
  ...studentAccountNavItems
];

export function getPageMeta(
  pathname: string,
): { title: string; description?: string } {
  const sortedByHrefLength = [...allNavItems].sort(
    (a, b) => b.href.length - a.href.length,
  );

  const match = sortedByHrefLength.find(
    (item) =>
      pathname === item.href ||
      pathname.startsWith(`${item.href}/`),
  );

  return match
    ? {
        title: match.label,
        description: match.description,
      }
    : {
        title: "لوحة التحكم",
      };
}
