import { CalendarDays, Clipboard, MapPin, UserPen } from "lucide-react";

/** 하단 탭(모바일)과 상단 메뉴(데스크톱)가 함께 쓰는 메인 탭 목록 */
export const navItems = [
  { href: "/home", label: "캘린더", icon: CalendarDays, requiresAuth: false },
  { href: "/board", label: "커뮤니티", icon: Clipboard, requiresAuth: false },
  { href: "/stadium", label: "구장", icon: MapPin, requiresAuth: false },
  { href: "/profile", label: "마이", icon: UserPen, requiresAuth: true },
];

/** 순위 화면은 캘린더 탭 안에 있으므로 캘린더 탭도 활성으로 본다. */
export function isNavActive(href: string, pathname: string): boolean {
  const paths = href === "/home" ? ["/home", "/standings"] : [href];
  return paths.some((p) => pathname === p || pathname.startsWith(p + "/"));
}
