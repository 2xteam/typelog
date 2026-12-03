"use client";

import { useMemo, useRef, useState } from "react";
import { XmasPlay, type XmasApi, type XmasItem } from "@/components/xmas/XmasPlay";
import { XmasCard } from "@/components/xmas/XmasCard";
import { xmasFontVars } from "@/components/xmas/fonts";
import { XMAS_CHARS, readAnswers, type XmasCode } from "@/components/xmas/letter";
import { score, type Answer } from "@/lib/scoring";
import type { Item, Outcome, Resolver } from "@/lib/quizTypes";
import "@/components/xmas/xmas.css";
import { Concept } from "./Concept";

type Q = { quiz: { title: string; cover?: { emoji?: string }; disclaimer?: string | null }; outcomes: Outcome[]; items: Item[]; resolver: Resolver };

/** 캐릭터만 바꿔 볼 때 쓰는 답 — 구간 가운데 거리 */
const SAMPLE_KM: Record<XmasCode, number> = {
  kevin: 87, snowman: 120, grinch: 342, gingerbread: 410, nutcracker: 768,
  elf: 912, scrooge: 1480, rudolph: 1234, jack: 2630, santa: 3100,
};

export function DevXmas({ quiz }: { quiz: Q }) {
  const saved = useRef<Record<string, Answer>>({});
  const [view, setView] = useState<{ code: XmasCode; answers: Answer[] } | null>(null);
  const [round, setRound] = useState(0);

  const api: XmasApi = useMemo(
    () => ({
      async save(answer) {
        saved.current[answer.linkId] = { linkId: answer.linkId, oids: answer.oids, value: answer.value as number | null };
        return { ok: true };
      },
    }),
    [],
  );

  const items: XmasItem[] = quiz.items.map((it) => ({
    linkId: it.linkId,
    type: it.type,
    text: it.text ?? null,
    emoji: it.emoji ?? null,
    note: it.note ?? null,
    scale: it.scale ?? null,
    options: (it.options ?? []).map((o) => ({ oid: o.oid, text: o.text, emoji: o.emoji ?? null })),
  }));

  function done() {
    const answers = Object.values(saved.current);
    const r = score({ outcomes: quiz.outcomes, items: quiz.items, resolver: quiz.resolver, resultTypes: [], answers });
    setView({ code: (r.code ?? "rudolph") as XmasCode, answers });
  }

  function sample(code: XmasCode) {
    const base = view?.answers.filter((a) => a.linkId !== "xmas_km") ?? [
      { linkId: "xmas_when", oids: ["night"] }, { linkId: "xmas_work", oids: ["busy"] }, { linkId: "xmas_hard", oids: ["ot"] },
      { linkId: "xmas_proud", oids: ["steady"] }, { linkId: "xmas_wish", oids: ["safe"] },
    ];
    setView({ code, answers: [...base, { linkId: "xmas_km", oids: [], value: SAMPLE_KM[code] }] });
    setRound((n) => n + 1);
  }

  function pick(code: XmasCode) {
    sample(code);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function restart() {
    saved.current = {};
    setView(null);
    window.scrollTo({ top: 0 });
  }

  const concept = <Concept items={quiz.items} onPick={pick} />;

  const chips = (
    <div className="xm-actions" style={{ marginTop: 22 }}>
      {(Object.keys(XMAS_CHARS) as XmasCode[]).map((c) => (
        <button key={c} type="button" className="xm-btn xm-btn--ghost" onClick={() => sample(c)}>
          {XMAS_CHARS[c].sign} {XMAS_CHARS[c].name}
        </button>
      ))}
    </div>
  );

  if (!view) {
    return (
      <>
        <XmasPlay attemptId="dev" resultPath="/dev-preview/xmas" quiz={{ title: quiz.quiz.title, emoji: quiz.quiz.cover?.emoji ?? null }} items={items} initialAnswers={[]} api={api} onDone={done} />
        <div className={`xm ${xmasFontVars}`} style={{ minHeight: 0, padding: "0 16px 30px" }}>
          <p className="xm-hint" style={{ textAlign: "center" }}>미리보기 — 질문을 건너뛰고 캐릭터 카드 바로 보기</p>
          {chips}
          {concept}
        </div>
      </>
    );
  }

  return (
    <div className={`xm ${xmasFontVars}`}>
      <div className="xm-result">
        <h1 className="xm-title">Merry Christmas</h1>
        <p className="xm-title-ko">{quiz.quiz.title}</p>
        <XmasCard key={`${view.code}-${round}`} code={view.code} answers={readAnswers(view.answers)} name="김러너" />
        {chips}
        <div className="xm-actions">
          <button type="button" className="xm-btn" onClick={restart}>
            질문부터 다시 해 보기
          </button>
        </div>
        {quiz.quiz.disclaimer ? <p className="xm-disclaimer">{quiz.quiz.disclaimer}</p> : null}
        {concept}
      </div>
    </div>
  );
}
