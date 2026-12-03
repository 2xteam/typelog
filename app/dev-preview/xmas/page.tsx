import type { Metadata } from "next";
import quiz from "@/content/quizzes/running-xmas-2026.json";
import { DevXmas } from "./DevXmas";

/**
 * 개발용 미리보기 — 런말정산 응시 → 크리스마스 카드를 DB 없이(디자인 리뷰용 — 운영에서도 열림, 검색 제외).
 * 답은 브라우저 안에서 채점한다. 아래 칩으로 캐릭터 10명의 카드를 바로 열어 볼 수 있다.
 */
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "런말정산 미리보기 | TypeLog", robots: { index: false, follow: false } };

export default function Page() {
  return <DevXmas quiz={quiz as never} />;
}
