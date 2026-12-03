"use client";

import { useState } from "react";
import { getGuestKey } from "@/lib/guestKey";
import { xmasFontVars } from "./fonts";
import { isXmasCode, readAnswers } from "./letter";
import { XmasCard } from "./XmasCard";
import "./xmas.css";

/**
 * 런말정산 결과 — 크리스마스 카드 한 장.
 * 카드 「To.」 이름은 본인만 고친다(러닝 노트와 같은 `custom.name`, 10자). 회원이면 닉네임이 기본값.
 * → my-obsidian-vault / 50-Plans/M 크리스마스 러너.md
 */

export type XmasPayload = {
  quiz: { title: string; disclaimer: string | null };
  isOwner?: boolean;
  ownerName?: string | null;
  custom?: { name?: string | null } | null;
  answers: { linkId: string; oids: string[]; value: unknown }[];
  result: { code: string | null };
};

export function XmasResult({ data, attemptId }: { data: XmasPayload; attemptId: string }) {
  const code = data.result.code;
  const [name, setName] = useState(data.custom?.name ?? data.ownerName ?? "");
  const [draft, setDraft] = useState(name);
  const [msg, setMsg] = useState<string | null>(null);

  if (!isXmasCode(code)) {
    return (
      <div className={`xm ${xmasFontVars}`}>
        <div className="xm-result">
          <p className="xm-hint">카드를 찾지 못했어요.</p>
        </div>
      </div>
    );
  }

  async function saveName() {
    const v = draft.trim().slice(0, 10);
    setMsg(null);
    const res = await fetch(`/api/attempts/${attemptId}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ guestKey: getGuestKey(), custom: { name: v } }),
    }).catch(() => null);
    const json = res ? await res.json().catch(() => null) : null;
    if (!res?.ok || !json?.ok) {
      setMsg("이름을 저장하지 못했어요.");
      return;
    }
    setName(json.custom?.name ?? v);
    setMsg("카드에 이름을 적었어요.");
  }

  return (
    <div className={`xm ${xmasFontVars}`}>
      <div className="xm-result">
        <h1 className="xm-title">Merry Christmas</h1>
        <p className="xm-title-ko">{data.quiz.title}</p>
        <XmasCard code={code} answers={readAnswers(data.answers)} name={name} />
        {data.isOwner ? (
          <form
            className="xm-name"
            onSubmit={(e) => {
              e.preventDefault();
              void saveName();
            }}
          >
            <label htmlFor="xm-name">카드 받는 사람</label>
            <input id="xm-name" value={draft} maxLength={10} placeholder="이름" onChange={(e) => setDraft(e.target.value)} />
            <button type="submit" className="xm-btn xm-btn--ghost">
              적기
            </button>
            {msg ? <span role="status">{msg}</span> : null}
          </form>
        ) : null}
        {data.quiz.disclaimer ? <p className="xm-disclaimer">{data.quiz.disclaimer}</p> : null}
      </div>
    </div>
  );
}
