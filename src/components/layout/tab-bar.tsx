"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileIcon, HomeIcon, MachineIcon, PhoneIcon, WrenchIcon } from "@/components/icons";
import { isActive } from "./header-client";

const icons = { home: HomeIcon, services: WrenchIcon, equipment: MachineIcon, portfolio: FileIcon, contact: PhoneIcon };

export type TabItem = { href: string; label: string; icon: keyof typeof icons };

/** Phone and tablet navigation, fixed at the bottom like a mobile app. */
export function TabBar({ items, label }: { items: TabItem[]; label: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="tabbar flex-none border-t border-line bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto flex max-w-xl">
        {items.map((it) => {
          const Icon = icons[it.icon];
          return (
            <li key={it.href} className="min-w-0 flex-1">
              <Link
                href={it.href}
                aria-current={isActive(pathname, it.href) ? "page" : undefined}
                className="flex min-h-14 flex-col items-center justify-center gap-0.5 border-t-4 border-transparent px-0.5 text-[0.72rem] font-bold text-ink-2 aria-[current]:border-accent aria-[current]:text-ink"
              >
                <Icon className="size-6" />
                <span className="max-w-full truncate">{it.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
