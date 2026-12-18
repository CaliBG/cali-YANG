"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { useLanguage } from "@/lib/language";
import { scrollEnv, useContainerEl } from "@/lib/scroll-env";
import { useInvitationOpen } from "@/components/invitation/InvitationGate";
import { createFolderTrigger } from "@/lib/credential-motion";
import type { Credential } from "@/lib/credentials";
import type { floatCards } from "./credential-float";
import styles from "./credential-folder.module.css";

type Props = {
  items: Credential[];
  thumbnail: (item: Credential, small: boolean) => string;
  onSelect: (item: Credential, source: HTMLButtonElement) => void;
  selected?: string;
};

// The pocket moves immediately, then each card takes a slightly different path.
const duration = 860;
const firstCardDelay = 60;
const stagger = 70;
// Direct links keep their own landing position, independent of scroll timing.
const anchorLine = .85;

export function CredentialLabel({item, image}: {item: Credential; image: string}) {
  const {lang} = useLanguage();
  return (
    <>
      <img src={image} alt="" loading="lazy" decoding="async" draggable={false} />
      <span>
        <small>{item.issuer[lang]}</small>
        <strong>{(item.shortTitle ?? item.title)[lang]}</strong>
      </span>
    </>
  );
}

export default function CredentialFolder({items, thumbnail, onSelect, selected}: Props) {
  const {lang} = useLanguage();
  const zh = lang === "zh";
  const container = useContainerEl();
  const unlocked = useInvitationOpen();
  const stage = useRef<HTMLDivElement>(null);
  const folder = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const physics = useRef<ReturnType<typeof floatCards> | null>(null);
  const dragged = useRef(false);
  const drag = useRef<{id: number; x: number; y: number; startX: number; startY: number} | null>(null);

  useLayoutEffect(() => {
    if (!container || !stage.current || !folder.current || !list.current) return;
    const scene = stage.current, cover = folder.current, tags = list.current;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => setReduced(mq.matches);
    motion();
    mq.addEventListener("change", motion);

    // Position every folded card inside the pocket, even after a change in
    // language, font metrics or column count. Offsets ignore animated transforms.
    const section = scene.closest("section")!;
    let bottomOffset = 0, rise = 0;
    const measure = () => {
      bottomOffset = cover.offsetTop + cover.offsetHeight;
      // Menu links should land with the whole pocket above the opening line.
      const bottomFromHeading = scene.getBoundingClientRect().top - section.getBoundingClientRect().top + bottomOffset;
      section.style.scrollMarginTop = `${Math.min(96, Math.floor(container.clientHeight * anchorLine - bottomFromHeading - 3))}px`;
      rise = tags.offsetHeight * .45;
      scene.style.setProperty("--rise", `-${rise}px`);
      for (const slot of Array.from(tags.children) as HTMLElement[]) {
        const dx = tags.offsetWidth / 2 - slot.offsetLeft - slot.offsetWidth / 2;
        const dy = cover.offsetTop + cover.offsetHeight * .47 - tags.offsetTop - slot.offsetTop - slot.offsetHeight / 2;
        slot.style.setProperty("--from-x", `${dx}px`);
        slot.style.setProperty("--from-y", `${dy}px`);
      }
    };
    const trigger = createFolderTrigger();
    const scroll = () => {
      if (!unlocked) return;
      // Use layout offsets so the animation can't retrigger itself.
      const bottom = scene.getBoundingClientRect().top + bottomOffset;
      const next = trigger(bottom, container.clientHeight, rise);
      if (next === undefined) return;
      if (!next && tags.contains(document.activeElement)) cover.focus({preventScroll:true});
      setOpen(next);
    };
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {root:container});
    observer.observe(scene);
    const size = new ResizeObserver(() => { measure(); scroll(); });
    size.observe(scene);
    size.observe(section);
    size.observe(tags);
    size.observe(container);
    measure();
    // Restore the deep link once translated text and web fonts have settled
    // behind the invitation screen. The entrance is now visible to the visitor.
    if (unlocked && location.hash === "#credentials") {
      scrollEnv.getLenisInstance()?.resize();
      scrollEnv.lenisScrollTo("#credentials", { immediate: true });
    }
    scroll();
    container.addEventListener("scroll", scroll, {passive:true});
    return () => {
      section.style.removeProperty("scroll-margin-top");
      observer.disconnect();
      size.disconnect();
      mq.removeEventListener("change", motion);
      container.removeEventListener("scroll", scroll);
    };
  }, [container, unlocked]);

  useEffect(() => {
    if (!visible || !open || selected || reduced || !list.current) return;
    const tags = list.current;
    let disposed = false;
    const timer = window.setTimeout(async () => {
      try {
        const {floatCards} = await import("./credential-float");
        if (disposed) return;
        physics.current = floatCards(tags, Array.from(tags.querySelectorAll("button")));
      } catch {
        // A static open folder still works offline or if the optional chunk fails.
      }
    }, firstCardDelay + duration + (items.length - 1) * stagger);
    const resize = new ResizeObserver(() => {
      if (!physics.current) return;
      physics.current.destroy();
      drag.current = null;
      physics.current = null;
      void import("./credential-float").then(({floatCards}) => {
        if (!disposed) physics.current = floatCards(tags, Array.from(tags.querySelectorAll("button")));
      });
    });
    resize.observe(tags);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      resize.disconnect();
      physics.current?.destroy();
      physics.current = null;
      drag.current = null;
    };
  }, [open, visible, reduced, selected, items.length]);

  function down(event: PointerEvent<HTMLButtonElement>, index: number) {
    dragged.current = false;
    // Preserve phone swipes on the page's Lenis scroll container.
    if (!physics.current || event.pointerType !== "mouse" || event.button !== 0) return;
    const pos = physics.current.grab(index);
    drag.current = {id:event.pointerId, x:pos.x, y:pos.y, startX:event.clientX, startY:event.clientY};
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLButtonElement>) {
    const d = drag.current;
    if (!d || event.pointerId !== d.id) return;
    const dx = event.clientX - d.startX, dy = event.clientY - d.startY;
    if (!dragged.current && Math.hypot(dx,dy) < 4) return;
    dragged.current = true;
    event.currentTarget.dataset.drag = "";
    physics.current?.move(d.x + dx, d.y + dy);
  }
  function up(event: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.id !== event.pointerId) return;
    physics.current?.release();
    drag.current = null;
    event.currentTarget.removeAttribute("data-drag");
  }

  return (
    <div ref={stage} className={styles.stage} data-open={open} data-credential-folder={visible ? "visible" : "hidden"}
      style={{
        "--open-duration": `${duration}ms`,
        "--first-delay": `${firstCardDelay}ms`,
        "--stagger": `${stagger}ms`,
      } as CSSProperties}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          folder.current?.focus({preventScroll:true});
          setOpen(false);
        }
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        const buttons = Array.from(list.current!.querySelectorAll("button"));
        const i = buttons.indexOf(event.target as HTMLButtonElement);
        const next = event.key === "ArrowDown" ? i + 1 : i < 0 ? buttons.length - 1 : i - 1;
        setOpen(true);
        requestAnimationFrame(() => buttons[(next + buttons.length) % buttons.length]?.focus({preventScroll:true}));
      }}>
      <button ref={folder} type="button" className={styles.folder} aria-expanded={open}
        aria-label={zh ? (open ? "收起证书文件夹" : "展开证书文件夹") : (open ? "Close credential folder" : "Open credential folder")}
        aria-controls="credential-items" onClick={() => setOpen(!open)}>
        <span aria-hidden="true" className={styles.back} />
        <span aria-hidden="true" className={styles.paper} />
        <span aria-hidden="true" className={styles.sheet} />
        <span aria-hidden="true" className={styles.front}>
          <span>{zh ? "杨子硕" : "Zishuo Yang"}</span>
          <span>{zh ? `${items.length} 项证书与徽章` : `${items.length} credentials`}</span>
        </span>
      </button>
      <ul id="credential-items" ref={list} className={styles.tags} inert={!open}>
        {items.map((item, i) => (
          <li key={item.id} style={{"--i": i} as CSSProperties}>
            <button type="button" className={styles.tag} aria-haspopup="dialog" data-selected={selected === item.id || undefined}
              aria-label={`${zh ? "预览" : "Preview"} ${item.issuer[lang]} · ${(item.shortTitle ?? item.title)[lang]} · ${item.type[lang]}`}
              onPointerDown={(event) => down(event, i)} onPointerMove={move}
              onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}
              onClick={(event) => { if (!dragged.current || event.detail === 0) onSelect(item, event.currentTarget); }}>
              <CredentialLabel item={item} image={thumbnail(item, true)} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
