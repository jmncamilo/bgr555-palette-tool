"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./MainButton.module.css";

type MainButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: ReactNode;
};

export function MainButton({ icon, children, className, type = "button", ...props }: MainButtonProps) {
  return (
    <button
      type={type}
      className={[styles.button, className].filter(Boolean).join(" ")}
      {...props}
    >
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </button>
  );
}