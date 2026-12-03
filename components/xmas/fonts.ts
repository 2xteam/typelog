import localFont from "next/font/local";
import { fMono, fSans, fSeal, fSerif } from "@/components/run/fonts";

/**
 * 런말정산 카드 글꼴 — 저장소에 든 글꼴만 쓴다(빌드 때 외부에 접속하지 않는다 → components/run/fonts.ts).
 *   카드 앞면 · 제목 — Playfair Display Italic (OFL). 인쇄된 금박 이탤릭처럼.
 *   손으로 쓴 부분(편지 · 장부 · 봉투 받는 사람) — 연성체 (OFL). 붓펜으로 단정하게 쓴 손글씨.
 *   손글씨 영문(Dear · Nice List) — Great Vibes (OFL).
 */
export const fDisplay = localFont({
  src: "../../assets/fonts/PlayfairDisplay-Italic-VF.ttf",
  style: "italic",
  weight: "400 900",
  variable: "--xm-display",
});
export const fHand = localFont({ src: "../../assets/fonts/YeonSung-Regular.woff2", weight: "400", variable: "--xm-letter" });
export const fScript = localFont({ src: "../../assets/fonts/GreatVibes-Regular.woff2", weight: "400", variable: "--xm-script" });

export const xmasFontVars = [fDisplay, fHand, fScript, fSeal, fSerif, fSans, fMono].map((f) => f.variable).join(" ");
