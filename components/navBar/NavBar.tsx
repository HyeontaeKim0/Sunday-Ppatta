"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";

import MyProfile from "./component/myProfile/MyProfile";
import SearchInput from "./component/searchInput/SearchInput";
import SSOModal, { useOverlayState } from "@/components/auth/SSOModal";
import { navItems } from "./navItems";

import Logo from "@/assets/logo/SundayPpatta.png";
import Image from "next/image";

export default function NavBar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const loginModalState = useOverlayState();

  return (
    <>
      <div className="flex h-14 items-center px-4 md:px-5 bg-white border-b border-[#e5e5e5] sticky top-0 z-40">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-4 md:gap-6">
            <Link href="/home" className="flex items-center">
              <Image src={Logo} alt="SUNDAY PPATTA" width={92} priority />
            </Link>
            <nav className="hidden md:flex items-center gap-5">
              {navItems.map((item) => {
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(item.href + "/");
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
