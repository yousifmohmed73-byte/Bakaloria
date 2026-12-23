"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SideNav() {
  const path = usePathname();
  const links = [
    { href: "/dashboard", label: "بياناتي" },
    { href: "/dashboard", label: "أبحاثي" },
    { href: "/subjects/arabic", label: "ابدأ البحث" },
  ];

  return (
    <div className="side-nav">
      {links.map((l) => (
        <Link key={l.label} href={l.href} className={path === l.href ? "active" : ""}>
          {l.label}
        </Link>
      ))}
    </div>
  );
}
