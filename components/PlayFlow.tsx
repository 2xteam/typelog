"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Sheet } from "@/components/Sheet";
import { getGuestKey } from "@/lib/guestKey";
import { RunPlay, type RunItem } from "@/components/run/RunPlay";
import { NotePlay } from "@/components/note/NotePlay";
import { XmasPlay, type XmasItem } from "@/components/xmas/XmasPlay";

/**
 * 응시 화면 — 한 문항씩.
 *
 * **답은 매 문항 저장한다.** 아이는 중간에 나간다. 뒤로 가서 고치는 것도
 * 정상이므로 막지 않는다(서버가 마지막 값만 남기고 횟수를 센다).
 *
 * 페이지가 아니라 컴포넌트인 이유 — 같은 흐름이 **두 껍데기**에서 돌아간다.
 * 앱 안(`/play/[id]`, 상단 메뉴 있음)과 공유 링크(`/r/[token]/…`, 헤더 없음).
 * 복사해 두면 한쪽만 고치는 일이 반드시 생긴다.
 * → my-obsidian-vault / 10-Projects/TypeLog.md
 */

type Option = { oid: string; text: string; emoji: string | null };
type Item = {
  linkId: string;
  type: string;
  text: string | null;
  emoji: string | null;
  required: boolean;
  repeats: boolean;
  scale: { min: number; max: number; labels?: string[] | null } | null;
  options: Option[];
};
type Answer = { linkId: string; oids: string[]; value: unknown };

export function PlayFlow({
  attemptId,
  resultPath,
}: {
  attemptId: string;
  /** 끝냈을 때 갈 곳. 껍데기마다 다르다 */
  resultPath: string;
}) {
  const router = useRouter();

  const [items, setItems] = useState<Item[] | null>(null);
  const [quiz, setQuiz] = useState<{ slug?: string; title: string; emoji: string | null; experience?: string | null } | null>(null);
  /** 러닝 기록 — 다른 화면으로 넘긴다 */
  const [run, setRun] = useState<{ items: RunItem[]; answers: Answer[]; preview: string | null } | null>(null);
  /** 러닝 노트 — 어두운 무대의 선택 화면으로 넘긴다 */
  const [note, setNote] = useState<{ items: Item[]; answers: Answer[] } | null>(null);
  /** 런말정산 — 크리스마스 카드 무대의 선택 화면으로 넘긴다 */
  const [xmas, setXmas] = useState<{ items: XmasItem[]; answers: Answer[] } | null>(null);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [at, setAt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      const res = await fetch(
        `/api/attempts/${attemptId}?guestKey=${encodeURIComponent(getGuestKey())}`,
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setMsg(data.error ?? "불러올 수 없어요.");
        return;
      }
      if (data.status === "completed") {
        router.replace(resultPath);
        return;
      }
      setQuiz(data.quiz);
      if (data.quiz?.experience === "running") {
        setRun({ items: data.items ?? [], answers: data.answers ?? [], preview: data.preview ?? null });
        return;
      }
      if (data.quiz?.experience === "note") {
        setNote({ items: data.items ?? [], answers: data.answers ?? [] });
        return;
      }
      if (data.quiz?.experience === "xmas") {
        setXmas({ items: data.items ?? [], answers: data.answers ?? [] });
        return;
      }
      setItems(data.items ?? []);
      const map: Record<string, Answer> = {};
      for (const a of data.answers ?? []) map[a.linkId] = a;
      setAnswers(map);
      // 이어하기 — 아직 답하지 않은 첫 문항으로
      const first = (data.items ?? []).findIndex((it: Item) => !map[it.linkId]);
      setAt(first === -1 ? Math.max(0, (data.items ?? []).length - 1) : first);
    })();
  }, [attemptId, resultPath, router]);

  const item = items?.[at] ?? null;
  const total = items?.length ?? 0;
  const done = useMemo(() => Object.keys(answers).length, [answers]);

  const save = useCallback(
    async (answer: Answer, finish: boolean) => {
      setBusy(true);
      setMsg(null);
      try {
        const res = await fetch(`/api/attempts/${attemptId}`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ guestKey: getGuestKey(), answer, finish }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          setMsg(data.error ?? "저장하지 못했어요.");
          return false;
        }
        if (data.finished) router.replace(resultPath);
        return true;
      } catch {
        setMsg("네트워크가 불안정해요.");
        return false;
      } finally {
        setBusy(false);
      }
    },
    [attemptId, resultPath, router],
  );

  const pick = useCallback(
    async (oid: string) => {
      if (!item || busy) return;
      const answer: Answer = { linkId: item.linkId, oids: [oid], value: null };
      setAnswers((prev) => ({ ...prev, [item.linkId]: answer }));
      const last = at === total - 1;
      const ok = await save(answer, last);
      if (ok && !last) setAt((i) => i + 1);
    },
    [item, busy, at, total, save],
  );

  if (msg && !items) {
    return (
      <Sheet eyebrow="TYPE PLAY" headline="여기서는 이어갈 수 없어요">
        <p className="lead">{msg}</p>
      </Sheet>
    );
  }
  if (run && quiz) {
    return (
      <RunPlay
        attemptId={attemptId}
        resultPath={resultPath}
        quiz={quiz}
        items={run.items}
        initialAnswers={run.answers}
        initialPreview={run.preview}
      />
    );
  }
  if (note && quiz) {
    return (
      <NotePlay
        attemptId={attemptId}
        resultPath={resultPath}
        quiz={quiz}
        items={note.items}
        initialAnswers={note.answers}
      />
    );
  }
  if (xmas && quiz) {
    return (
      <XmasPlay
        attemptId={attemptId}
        resultPath={resultPath}
        quiz={quiz}
        items={xmas.items}
        initialAnswers={xmas.answers}
      />
    );
  }
  if (!item || !quiz) return null;

  const chosen = answers[item.linkId]?.oids?.[0] ?? null;
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <Sheet tone="dark" eyebrow={`${quiz.emoji ?? ""} ${quiz.title}`.trim()} headline={item.text ?? ""}>
      <div className="play-progress" aria-hidden="true">
        <div className="play-progress-fill" style={{ width: `${pct}%` }} />
      </div>
      <p className="play-count">
        {at + 1} / {total}
      </p>

      <div style={{ display: "grid", gap: 10, marginTop: 20 }}>
        {item.options.map((o) => (
          <button
            key={o.oid}
            type="button"
            className="play-option"
            data-chosen={chosen === o.oid}
            onClick={() => void pick(o.oid)}
            disabled={busy}
          >
            {o.emoji ? <span aria-hidden="true">{o.emoji}</span> : null}
            <span>{o.text}</span>
          </button>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 20, flexWrap: "wrap" }}>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => setAt((i) => Math.max(0, i - 1))}
          disabled={at === 0 || busy}
        >
          ← 앞 질문
        </button>
        {chosen && at < total - 1 ? (
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setAt((i) => Math.min(total - 1, i + 1))}
            disabled={busy}
          >
            다음 →
          </button>
        ) : null}
      </div>

      {msg ? <p className="quiz-msg">{msg}</p> : null}
    </Sheet>
  );
}
