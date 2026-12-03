"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getGuestKey } from "@/lib/guestKey";
import { xmasFontVars } from "./fonts";
import { Q } from "./letter";
import "./xmas.css";

/**
 * 런말정산 응시 — 한 화면에 질문 하나. 거리는 숫자로, 나머지는 큰 종이 타일로.
 * 답은 매 화면 저장한다(일반 질문지와 같다). 뒤로 가서 고칠 수 있다.
 * 마지막 답을 내면 「산타가 정산하는 중」 도장을 찍고 결과(카드)로 간다.
 * → my-obsidian-vault / 50-Plans/M 크리스마스 러너.md
 */

export type XmasItem = {
  linkId: string;
  type: string;
  text: string | null;
  emoji: string | null;
  note?: string | null;
  scale?: { min: number; max: number } | null;
  options: { oid: string; text: string; emoji?: string | null }[];
};
type Answer = { linkId: string; oids: string[]; value: unknown };

export type XmasApi = { save: (answer: Answer, finish: boolean) => Promise<{ ok: boolean; error?: string }> };

export function attemptApi(attemptId: string): XmasApi {
  return {
    async save(answer, finish) {
      try {
        const res = await fetch(`/api/attempts/${attemptId}`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ guestKey: getGuestKey(), answer, finish }),
        });
        const data = await res.json();
        return res.ok && data.ok ? { ok: true } : { ok: false, error: data.error ?? "저장하지 못했어요." };
      } catch {
        return { ok: false, error: "네트워크가 불안정해요." };
      }
    },
  };
}

const KM_CHIPS = [100, 300, 700, 1200, 2500];

export function XmasPlay({
  attemptId,
  resultPath,
  quiz,
  items,
  initialAnswers,
  api,
  onDone,
}: {
  attemptId: string;
  resultPath: string;
  quiz: { title: string; emoji: string | null };
  items: XmasItem[];
  initialAnswers: Answer[];
  api?: XmasApi;
  /** 개발용 미리보기 — 결과로 가는 대신 부른다 */
  onDone?: () => void;
}) {
  const router = useRouter();
  const io = useMemo(() => api ?? attemptApi(attemptId), [api, attemptId]);
  const [answers, setAnswers] = useState<Record<string, Answer>>(() => Object.fromEntries(initialAnswers.map((a) => [a.linkId, a])));
  const [at, setAt] = useState(() => {
    const first = items.findIndex((it) => !initialAnswers.some((a) => a.linkId === it.linkId));
    return first === -1 ? Math.max(0, items.length - 1) : first;
  });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [gen, setGen] = useState(false);
  const item = items[at] ?? null;
  const [km, setKm] = useState<string>(() => {
    const v = initialAnswers.find((a) => a.linkId === Q.km)?.value;
    return typeof v === "number" ? String(v) : "";
  });

  const finish = useCallback(() => (onDone ? onDone() : router.replace(resultPath)), [onDone, router, resultPath]);

  useEffect(() => {
    if (!gen) return;
    const t = window.setTimeout(finish, 2600);
    return () => window.clearTimeout(t);
  }, [gen, finish]);

  const submit = useCallback(
    async (answer: Answer) => {
      if (!item || busy) return;
      setAnswers((prev) => ({ ...prev, [item.linkId]: answer }));
      const last = at === items.length - 1;
      setBusy(true);
      setMsg(null);
      const r = await io.save(answer, last);
      setBusy(false);
      if (!r.ok) {
        setMsg(r.error ?? "저장하지 못했어요.");
        return;
      }
      if (last) setGen(true);
      else setAt((i) => i + 1);
    },
    [item, busy, at, items.length, io],
  );

  if (gen) {
    return (
      <div className={`xm ${xmasFontVars}`}>
        <div className="xm-play">
          <div className="xm-gen" onClick={finish} role="button" tabIndex={0} aria-label="결과 바로 보기">
            <div>
              <p className="xm-gen-big">Checking it twice…</p>
              <p className="xm-gen-ko">산타가 올해 러닝을 정산하고 있어요</p>
              <div className="xm-gen-stamp">
                북극
                <br />
                정산 중
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isKm = item?.type === "integer";
  const kmNum = Math.round(Number(km));
  const kmOk = km.trim() !== "" && Number.isFinite(kmNum) && kmNum >= 0 && kmNum <= (item?.scale?.max ?? 10000);
  const chosen = item ? (answers[item.linkId]?.oids?.[0] ?? null) : null;

  return (
    <div className={`xm ${xmasFontVars}`}>
      <div className="xm-play">
        <div className="xm-top">
          <button type="button" className="xm-back" onClick={() => setAt((i) => Math.max(0, i - 1))} disabled={at === 0 || busy} aria-label="앞 질문">
            ←
          </button>
          <div className="xm-bar" aria-hidden="true">
            {items.map((it, i) => (
              <i key={it.linkId} data-on={i <= at} />
            ))}
          </div>
          <span className="xm-count">
            {at + 1}/{items.length}
          </span>
        </div>

        {item ? (
          <div className="xm-stage" key={item.linkId}>
            <p className="xm-eyebrow">Dear Santa,</p>
            {item.emoji ? <p className="xm-emoji" aria-hidden="true">{item.emoji}</p> : null}
            <h1 className="xm-q">{item.text}</h1>
            {item.note ? <p className="xm-note">{item.note}</p> : null}

            {isKm ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (kmOk) void submit({ linkId: item.linkId, oids: [], value: kmNum });
                }}
              >
                <div className="xm-km-row">
                  <input
                    className="xm-km-in"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={item.scale?.max ?? 10000}
                    placeholder="0"
                    value={km}
                    onChange={(e) => setKm(e.target.value)}
                    aria-label="올해 달린 거리(km)"
                    autoFocus
                  />
                  <span className="xm-km-unit">km</span>
                </div>
                <div className="xm-chips" aria-label="빠르게 넣기">
                  {KM_CHIPS.map((n) => (
                    <button key={n} type="button" onClick={() => setKm(String(n))}>
                      {n.toLocaleString("ko-KR")}km
                    </button>
                  ))}
                </div>
                <button type="submit" className="xm-btn xm-next" disabled={!kmOk || busy}>
                  다음 →
                </button>
              </form>
            ) : (
              <div className="xm-tiles">
                {item.options.map((o) => (
                  <button key={o.oid} type="button" className="xm-tile" data-chosen={chosen === o.oid} disabled={busy}
                    onClick={() => void submit({ linkId: item.linkId, oids: [o.oid], value: null })}>
                    <span className="xm-tile-em" aria-hidden="true">{o.emoji ?? "🎄"}</span>
                    <span>{o.text}</span>
                  </button>
                ))}
              </div>
            )}
            {msg ? <p className="xm-msg">{msg}</p> : null}
          </div>
        ) : null}
        <p className="xm-fine">
          {quiz.emoji} {quiz.title}
        </p>
      </div>
    </div>
  );
}
