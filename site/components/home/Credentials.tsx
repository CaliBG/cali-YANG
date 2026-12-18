"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { credentials, type Credential } from "@/lib/credentials";
import { useLanguage } from "@/lib/language";
import { scrollEnv } from "@/lib/scroll-env";
import research from "@/components/research/research.module.css";
import styles from "./credentials.module.css";
import CredentialFolder, { CredentialLabel } from "./CredentialFolder";
import folderStyles from "./credential-folder.module.css";

const issuerCount = new Set(credentials.map((item) => item.issuer.en)).size;

function preview(item: Credential, thumbnail = false) {
  return asset(`/credentials/${item.id}${thumbnail ? "-thumb" : ""}.webp`);
}

type Selection = { item: Credential; source: HTMLButtonElement };

function CredentialPreview({ item, source, onClose }: Selection & { onClose: () => void }) {
  const { lang } = useLanguage();
  const zh = lang === "zh";
  const dialog = useRef<HTMLDialogElement>(null);
  const rotor = useRef<HTMLDivElement>(null);
  const flip = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    const layer = dialog.current!;
    const card = rotor.current!;
    const from = source.getBoundingClientRect();
    layer.showModal();
    const lenis = scrollEnv.getLenisInstance();
    const resume = lenis && !lenis.isStopped;
    if (resume) lenis.stop();

    // Move the two faces as one object. The unscaled front is twice the
    // source size so its first frame matches the original floating label.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const to = card.getBoundingClientRect();
      const x = from.left + from.width / 2 - to.left - to.width / 2;
      const y = from.top + from.height / 2 - to.top - to.height / 2;
      const tilt = getComputedStyle(source).getPropertyValue("--tilt").trim() || "0deg";
      flip.current = card.animate([
        { transform: `translate3d(${x}px,${y}px,0) rotateZ(${tilt}) rotateY(0deg) scale(.5)` },
        { transform: "translate3d(0,0,0) rotateZ(0deg) rotateY(180deg) scale(1)" },
      ], { duration: 620, easing: "cubic-bezier(.32,.05,.18,1)", fill: "both" });
    }
    return () => {
      flip.current?.cancel();
      if (resume) lenis.start();
    };
  }, [source]);

  const close = () => {
    const animation = flip.current;
    if (!animation || animation.playState === "idle") {
      dialog.current?.close();
      return;
    }
    if (animation.playbackRate < 0) return;
    dialog.current?.setAttribute("data-closing", "");
    animation.onfinish = () => dialog.current?.close();
    animation.reverse();
    animation.updatePlaybackRate(-1.4);
  };

  return (
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="credential-title"
      data-lenis-prevent onClose={onClose} onKeyDown={(event) => event.stopPropagation()}
      onCancel={(event) => { event.preventDefault(); close(); }}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
      <div ref={rotor} className={styles.rotor} data-item={item.id}>
        <div className={`${folderStyles.tag} ${styles.flipLabel}`} aria-hidden="true"
          style={{width:source.offsetWidth, height:source.offsetHeight}}>
          <CredentialLabel item={item} image={preview(item,true)} />
        </div>
        <div className={styles.reverse}>
          <div className={styles.tint} aria-hidden="true" style={{backgroundImage:`url("${preview(item,true)}")`}} />
          <button type="button" className={styles.close} onClick={close}
            aria-label={zh ? "关闭预览" : "Close preview"}>
            <span aria-hidden="true">×</span>
          </button>
          <div className={styles.artwork}>
            <img src={preview(item)} alt={`${item.issuer[lang]} · ${item.title[lang]} · ${item.type[lang]}`}
              style={{backgroundImage:`url("${preview(item,true)}")`}} />
          </div>
          <div className={styles.details}>
            <p className={styles.small}>{item.issuer[lang]} · {item.type[lang]}</p>
            <h3 id="credential-title">{item.title[lang]}</h3>
            <p className={styles.description}>{item.description[lang]}</p>
            <dl className={styles.dates}>
              <div><dt>{zh ? "颁发日期" : "Issued"}</dt><dd><time dateTime={item.issued}>{item.issued}</time></dd></div>
              {item.expires && <div><dt>{zh ? "有效期至" : "Valid until"}</dt><dd><time dateTime={item.expires}>{item.expires}</time></dd></div>}
            </dl>
          </div>
        </div>
      </div>
    </dialog>
  );
}

export default function Credentials() {
  const { lang } = useLanguage();
  const zh = lang === "zh";
  const [active, setActive] = useState<Selection | null>(null);

  return (
    <section id="credentials" lang={zh ? "zh-CN" : "en"} aria-labelledby="credentials-heading"
      className={`${research.section} ${styles.section}`}>
      <div className={research.sectionInner}>
        <div className={research.sectionHeading}>
          <h2 id="credentials-heading">{zh ? "证书与徽章" : "Certificates & Badges"}</h2>
          <p className={research.asOf}>
            {zh ? `${credentials.length} 项凭证 · ${issuerCount} 家机构` : `${credentials.length} credentials · ${issuerCount} issuers`}
          </p>
        </div>
        <CredentialFolder items={credentials} thumbnail={preview} onSelect={(item, source) => setActive({item, source})} selected={active?.item.id} />
      </div>
      {active && <CredentialPreview {...active} onClose={() => setActive(null)} />}
    </section>
  );
}
