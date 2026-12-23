"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import SSOModal, { useOverlayState } from "@/components/auth/SSOModal";
import { isNavActive, navItems } from "./navItems";

const navItemClassName =
  "group flex flex-col items-center justify-center gap-0.5 flex-1 h-full active:bg-[#f5f5f5] transition-colors";

export default function BottomNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const loginModalState = useOverlayState();

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-[#e5e5e5] pb-[max(env(safe-area-inset-bottom),0.75rem)] md:hidden">
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => {
            const isActive = isNavActive(item.href, pathname);
            const Icon = isActive ? item.filledIcon : item.icon;

            if (item.requiresAuth && !session) {
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={loginModalState.open}
                  className={navItemClassName}
                >
                  <Icon className="text-[#737373] group-active:text-signature" />
                  <span className="text-[10px] font-semibold text-[#737373] group-active:text-signature">
                    {item.label}
                  </span>
                </button>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                className={navItemClassName}
              >
                <Icon
                  className={
                    isActive
                      ? "text-signature"
                      : "text-[#737373] group-active:text-signature"
                  }
                />
                <span
                  className={`text-[10px] font-semibold ${
                    isActive
                      ? "text-signature"
                      : "text-[#737373] group-active:text-signature"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
      <SSOModal state={loginModalState} />
    </>
  );
}
