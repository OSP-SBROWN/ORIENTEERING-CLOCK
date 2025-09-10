"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/setup", label: "Setup" },
  { href: "/clock", label: "Clock" },
  { href: "/scoreboard", label: "Scoreboard" },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-3 flex-wrap items-center text-sm mb-4">
      {links.map(l => {
        const active = pathname === l.href;
        return (
          <Link key={l.href} href={l.href} className={`px-3 py-1 rounded border ${active ? 'bg-foreground text-background' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}>
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
