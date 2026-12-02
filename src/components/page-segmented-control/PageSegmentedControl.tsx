"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./PageSegmentedControl.module.css";

const pages = [
  { href: "/", label: "Color picker", icon: "picker" },
  { href: "/palette-analyzer", label: "Palette analyzer", icon: "analyzer" },
] as const;

function PageIcon({ name }: { name: (typeof pages)[number]["icon"] }) {
  if (name === "picker") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="m14.7 6.3 3 3m-9.9 9.9-4.2 1.2 1.2-4.2L16.1 4.9a2.1 2.1 0 0 1 3 3L8.7 18.3Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="m5.4 16.2 2.4 2.4M4 4.5h.01M7.5 3v.01M4 8h.01"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13Z"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M8 4v5m4-5v5m4-5v5M4 9h16M8 13h2m4 0h2m-8 4h2m4 0h2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function PageSegmentedControl() {
  const pathname = usePathname();

  return (
    <header className={styles.stickyHeader}>
      <nav className={styles.control} aria-label="Main navigation">
        {pages.map(({ href, label, icon }) => {
          const isActive = pathname === href;

          return (
            <Link
              key={href}
              href={href}
              className={`${styles.link} ${isActive ? styles.active : ""}`}
              aria-current={isActive ? "page" : undefined}
            >
              <PageIcon name={icon} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
