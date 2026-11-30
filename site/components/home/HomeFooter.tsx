"use client";

import { SOCIAL_LINKS, SOCIAL_NAMES_ZH } from "@/lib/social-links";

// Footer #contact（docs/13-homepage.md §9，模块 28192，SSR 行 311–356）
// - footer 整体 pointer-events-none（穿透给背景 cnt.gltf 模型/视差），
//   文字 span 与链接单独 pointer-events-auto
// - 大字与邮箱使用 ScrambleText；社交链接复用侧栏平台图标。
// - footer 元素注册为 WebGL section "footer"（cnt.gltf 锚点 + 玻璃折射宿主）

import { useWebGLSectionRef } from "@/components/webgl/store";
import AsciiScramble from "@/components/AsciiScramble";
import SocialIcon from "@/components/SocialIcon";
import { useLanguage } from "@/lib/language";

const FOOTER_ROW_CLASS =
  "gap-2 grid grid-cols-12 font-bold text-[7.2svw] lg:text-[6svw] 2xl:text-[5svw] xl:text-[5.6svw] uppercase leading-none";

const WDTH_120 = { fontVariationSettings: '"wdth" 120' } as const;

const FOOTER_LINK_CLASS =
  "block before:absolute relative before:inset-0 p-2 lg:hover:before:border-l1 before:border-2 before:border-transparent active:before:border-l1 before:border-dotted uppercase before:content-[''] before:transition-colors before:duration-200 cursor-pointer pointer-events-auto before:pointer-events-none";



export default function HomeFooter() {
  const footerRef = useWebGLSectionRef("footer");
  const { lang } = useLanguage();
  const zh = lang === "zh";
  // CJK 全字面字形在 leading-none 下相邻行墨迹盒几乎相触，中文稍加行距
  const rowClass = zh
    ? `${FOOTER_ROW_CLASS} !leading-[1.12]`
    : FOOTER_ROW_CLASS;
  return (
    <footer
      id="contact"
      ref={footerRef}
      className="z-10 relative flex flex-col justify-center p-6 lg:p-16 w-full h-dvh lg:h-screen pointer-events-none"
    >
      <div className={rowClass} style={WDTH_120}>
        <AsciiScramble
          key={`f1a-${lang}`}
          text={zh ? "感知" : "Perception"}
          startDelayMs={300}
          className="col-span-6 md:col-span-5 xl:col-span-4 md:col-start-2 xl:col-start-3 text-left pointer-events-auto"
        />
        <AsciiScramble
          key={`f1b-${lang}`}
          text={zh ? "归零" : "Reset"}
          startDelayMs={300}
          reverse
          className="col-span-6 md:col-span-5 xl:col-span-4 text-right pointer-events-auto"
        />
      </div>
      <div className={rowClass} style={WDTH_120}>
        <AsciiScramble
          key={`f2-${lang}`}
          text={zh ? "一切" : "Everything"}
          startDelayMs={300}
          className="col-span-12 md:col-start-2 xl:col-start-3 text-left pointer-events-auto"
        />
      </div>
      <div className={rowClass} style={WDTH_120}>
        <AsciiScramble
          key={`f3-${lang}`}
          text={zh ? "重新开始" : "Begins Anew"}
          startDelayMs={300}
          reverse
          className="col-span-12 md:col-end-12 xl:col-end-11 text-right pointer-events-auto"
        />
      </div>
      <div className="absolute inset-0 flex flex-col justify-end px-4 lg:px-14 py-18 lg:py-24 font-sans text-sm lg:text-base">
        <div className="flex lg:flex-row flex-col lg:items-center justify-between gap-3 w-full">
          <a className={FOOTER_LINK_CLASS} href="mailto:yzs13968803946@qq.com">
            <AsciiScramble text="yzs13968803946@qq.com" startDelayMs={300} />
          </a>
          <div className="flex items-center justify-between w-full max-w-[360px] lg:w-[384px] lg:max-w-none" aria-label={zh ? "个人主页" : "Social profiles"}>
            {SOCIAL_LINKS.map(([label, href]) => (
              <a
                key={label}
                className="flex shrink-0 items-center justify-center size-11 rounded-xl text-l1 pointer-events-auto transition-colors hover:text-[#4466ff] hover:bg-black/5 dark:hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4466ff]"
                target="_blank"
                rel="noopener noreferrer"
                href={href}
                title={zh ? SOCIAL_NAMES_ZH[label] : label}
                aria-label={`${zh ? SOCIAL_NAMES_ZH[label] : label}${zh ? "（新窗口打开）" : " (opens in a new tab)"}`}
              >
                <SocialIcon platform={label} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
