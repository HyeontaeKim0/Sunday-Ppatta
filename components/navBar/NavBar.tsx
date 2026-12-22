"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";

import MyProfile from "./component/myProfile/MyProfile";
import SearchInput from "./component/searchInput/SearchInput";
import SSOModal, { useOverlayState } from "@/components/auth/SSOModal";
import HomeSwitch from "./HomeSwitch";
import { isNavActive, navItems } from "./navItems";


export default function NavBar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const loginModalState = useOverlayState();
  const currentTab = navItems.find((item) => isNavActive(item.href, pathname));

  return (
    <>
      <div className="flex h-14 items-center px-4 md:px-5 bg-white border-b border-[#e5e5e5] sticky top-0 z-40">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-4 md:gap-6">
            {/* 모바일: 예전 로고 자리에 캘린더|순위 토글. 두 화면에서만 보인다. */}
            {(pathname === "/home" || pathname === "/standings") && (
              <HomeSwitch
                current={pathname}
                className="w-32 md:hidden"
              />
            )}
            {/* 모바일: 캘린더 외의 탭은 지금 위치를 왼쪽에 적는다. */}
            {currentTab && currentTab.href !== "/home" && (
              <span className="text-lg font-bold text-[#191f28] md:hidden">
                {currentTab.label}
              </span>
            )}
            <nav className="hidden md:flex items-center gap-5">
              {navItems.map((item) => {
                const isActive = isNavActive(item.href, pathname);
                const className = `text-sm font-semibold cursor-pointer ${
                  isActive ? "text-signature" : "text-[#737373]"
                }`;

                return item.requiresAuth && !session ? (
                  <button
                    key={item.href}
                    type="button"
                    onClick={loginModalState.open}
                    className={className}
                  >
                    {item.label}
                  </button>
                ) : (
                  <Link key={item.href} href={item.href} className={className}>
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1">
            {session ? (
              <MyProfile session={session} />
            ) : (
              <button
                onClick={loginModalState.open}
                className="rounded-full bg-signature px-4 py-1.5 md:px-5 md:py-2 text-sm font-semibold text-white hover:brightness-90 transition-colors cursor-pointer"
              >
                시작하기
              </button>
            )}
          </div>
        </div>
      </div>
      <SSOModal state={loginModalState} />
    </>
  );
}
