"use client";

// Motion reference: React Bits Staggered Menu (reactbits.dev/components/staggered-menu).
// Native transitions preserve in-flight positions when the user reverses the menu.
import { useEffect, useLayoutEffect, useRef, type CSSProperties, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { asset } from "@/lib/asset";
import { useLanguage } from "@/lib/language";
import { useFullscreenTransition } from "@/lib/fullscreen-transition";
import { scrollEnv, useContainerEl } from "@/lib/scroll-env";
import { SOCIAL_LINKS } from "@/lib/social-links";
import ThemeToggle from "./ThemeToggle";
import SoundToggle from "./SoundToggle";
import LangToggle from "./LangToggle";
import SocialIcon from "./SocialIcon";
import styles from "./staggered-menu.module.css";

export default function StaggeredMenu({ onAnchor }: { onAnchor: (anchor: string) => void }) {
  const { lang } = useLanguage(), zh = lang === "zh";
  const { menuOpen, setMenuOpen, startNavigation } = useFullscreenTransition();
  const pathname = usePathname();
  const container = useContainerEl();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(true);
  const previousPath = useRef(pathname);
  const wasOpen = useRef(false);
  const afterClose = useRef<(() => void) | null>(null);

  const close = (restore = true) => { restoreFocus.current = restore; setMenuOpen(false); };

  useEffect(() => {
    if (pathname !== previousPath.current) { previousPath.current = pathname; setMenuOpen(false); }
  }, [pathname, setMenuOpen]);

  useLayoutEffect(() => {
    if (!menuOpen) {
      if (wasOpen.current && restoreFocus.current) button.current?.focus({ preventScroll: true });
      wasOpen.current = false;
      const action = afterClose.current;
      afterClose.current = null;
      action?.();
      return;
    }
    wasOpen.current = true;
    const lenis = scrollEnv.getLenisInstance();
    const stopped = lenis?.isStopped;
    const overflow = container?.style.overflow ?? "";
    const inert = container?.inert ?? false;
    const hidden = container?.getAttribute("aria-hidden");
    if (container) { container.style.overflow = "hidden"; container.inert = true; container.setAttribute("aria-hidden", "true"); }
    if (lenis && !stopped) lenis.stop();
    const focusFrame = requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>("a[href]")?.focus({ preventScroll: true }));
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); restoreFocus.current = true; setMenuOpen(false); return; }
      // Keep the page's scroll shortcuts from moving an obscured page.
      if (!event.metaKey && !event.ctrlKey && ["t", "b"].includes(event.key.toLowerCase())) event.stopImmediatePropagation();
      if (event.key !== "Tab") return;
      const controls = [button.current, ...Array.from(panel.current?.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), [role="button"][tabindex="0"]') ?? [])].filter(Boolean) as HTMLElement[];
      const first = controls[0], last = controls[controls.length-1];
      if (event.shiftKey && (document.activeElement === first || !controls.includes(document.activeElement as HTMLElement))) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || !controls.includes(document.activeElement as HTMLElement))) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", keyboard, true);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", keyboard, true);
      if (container) {
        container.style.overflow = overflow; container.inert = inert;
        if (hidden === null || hidden === undefined) container.removeAttribute("aria-hidden"); else container.setAttribute("aria-hidden", hidden);
      }
      if (lenis && !stopped) lenis.start();
    };
  }, [menuOpen, container, setMenuOpen]);

  const socialNames: Record<string, string> = { RedNote: "小红书", Bilibili: "哔哩哔哩", "NetEase Music": "网易云音乐", YouTube: "YouTube", Instagram: "Instagram", Douyin: "抖音" };
  const items = [
    { label: zh ? "首页" : "Home", href: "/" },
    { label: zh ? "作品" : "Work", href: "/#selected-work", anchor: "#selected-work" },
    { label: zh ? "研究与投稿" : "Research", href: "/#research", anchor: "#research" },
    { label: zh ? "联系" : "Contact", href: "/#contact", anchor: "#contact" },
    { label: zh ? "简历" : "Résumé", href: "/resume/" },
  ];
  const navigate = (event: MouseEvent<HTMLAnchorElement>, item: typeof items[number]) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    // Run after the layout cleanup restores the scroll controller.
    afterClose.current = () => {
      if (item.anchor) onAnchor(item.anchor);
      else if (pathname.replace(/\/$/, "") === item.href.replace(/\/$/, "")) scrollEnv.lenisScrollTo(0, { lerp: .1 });
      else startNavigation(item.href);
    };
    close(false);
  };

  return <div className={styles.root} data-open={menuOpen} data-staggered-menu role={menuOpen ? "dialog" : undefined} aria-modal={menuOpen || undefined} aria-label={menuOpen ? (zh ? "网站导航" : "Website navigation") : undefined}>
    <button ref={button} type="button" className={styles.toggle} data-menu-toggle
      aria-label={menuOpen ? (zh ? "关闭菜单" : "Close menu") : (zh ? "打开菜单" : "Open menu")}
      aria-expanded={menuOpen} aria-controls="portfolio-menu-panel"
      onClick={() => { restoreFocus.current = true; setMenuOpen(value => !value); }}>
      <span className={styles.toggleMask} aria-hidden="true"><span className={styles.toggleWords}><span>{zh ? "菜单" : "Menu"}</span><span>{zh ? "关闭" : "Close"}</span></span></span>
      <span className={styles.icon} aria-hidden="true"><i /><i /></span>
    </button>
    <div className={styles.backdrop} aria-hidden="true" onClick={() => close()} />
    <div className={`${styles.layer} ${styles.lavender}`} aria-hidden="true" />
    <div className={`${styles.layer} ${styles.purple}`} aria-hidden="true" />
    <div ref={panel} id="portfolio-menu-panel" className={styles.panel}
      aria-label={zh ? "网站导航" : "Website navigation"} aria-hidden={!menuOpen} inert={!menuOpen}>
      <nav aria-label={zh ? "主导航" : "Main navigation"}>
        <ol className={styles.items}>{items.map((item, index) => <li key={item.href} className={styles.item} style={{ "--item": index } as CSSProperties}>
          <a href={asset(item.href)} onClick={event => navigate(event, item)} aria-current={!item.anchor && pathname.replace(/\/$/, "") === item.href.replace(/\/$/, "") ? "page" : undefined}>
            <span className={styles.itemLabel}>{item.label}</span><span className={styles.number} aria-hidden="true">{String(index+1).padStart(2,"0")}</span>
          </a>
        </li>)}
          {[ThemeToggle, SoundToggle, LangToggle].map((Control, index) => <li key={index} className={styles.item} style={{ "--item": items.length + index } as CSSProperties}>
            <div className={styles.settingRow}>
              <Control dottedClass={`${styles.setting} ${styles.itemLabel}`} initialStartDelayMs={0} />
              <span className={styles.number} aria-hidden="true">{String(items.length + index + 1).padStart(2, "0")}</span>
            </div>
          </li>)}
        </ol>
      </nav>
      <div className={styles.bottom}>
        <div className={styles.socials} aria-label={zh ? "社交链接" : "Social links"}>
          {SOCIAL_LINKS.map(([label, href], index) => <a key={href} href={href} target="_blank" rel="noopener noreferrer" title={zh ? socialNames[label] : label} aria-label={`${zh ? socialNames[label] : label}${zh ? "（新窗口打开）" : " (opens in a new tab)"}`} style={{ "--item": index } as CSSProperties}><SocialIcon platform={label} /></a>)}
        </div>
      </div>
    </div>
  </div>;
}
