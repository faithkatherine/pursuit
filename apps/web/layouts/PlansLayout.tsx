import React from "react";
import backgroundStyles from "@web/styles/background.module.css";
import styles from "./PlansLayout.module.css";

interface PlansLayoutProps {
  children: React.ReactNode;
  activeItem?: "discover" | "plans" | "me";
  sidebarContent?: React.ReactNode;
  variant?: "gradient" | "warm";
}

const navItems = [
  { key: "discover", href: "/discover", label: "Discover", icon: "⌖" },
  { key: "plans", href: "/plans", label: "Plans", icon: "◫" },
  { key: "me", href: "/me", label: "Me", icon: "◌" },
];

export const PlansLayout: React.FC<PlansLayoutProps> = ({
  children,
  activeItem = "plans",
  sidebarContent,
  variant = "gradient",
}) => {
  const rootClassName =
    variant === "gradient"
      ? backgroundStyles.gradientBackground
      : styles.warmBackground;

  return (
    <div className={rootClassName}>
      <div className={styles.shell}>
        <aside className={styles.sidebar} aria-label="Primary navigation">
          <p className={styles.wordmark}>Pursuit</p>
          {navItems.map((item) => (
            <a
              key={item.href}
              className={`${styles.navLink} ${activeItem === item.key ? styles.navLinkActive : ""}`}
              href={item.href}
              aria-current={activeItem === item.key ? "page" : undefined}
            >
              <span className={styles.navIcon} aria-hidden="true">
                {item.icon}
              </span>
              <span className={styles.navLabel}>{item.label}</span>
            </a>
          ))}
          {sidebarContent && (
            <div className={styles.sidebarContent}>{sidebarContent}</div>
          )}
          <p className={styles.colophon}>
            “Your city has more going on than you think.”
          </p>
        </aside>
        <main className={styles.content}>
          <div className={styles.contentInner}>{children}</div>
        </main>
        <nav className={styles.bottomNav} aria-label="Primary navigation">
          {navItems.map((item) => (
            <a
              key={item.href}
              className={`${styles.bottomLink} ${activeItem === item.key ? styles.bottomLinkActive : ""}`}
              href={item.href}
              aria-current={activeItem === item.key ? "page" : undefined}
            >
              <span aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
};
