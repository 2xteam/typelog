"use client";

import {
  CONV_RULES,
  HARD,
  LEDGER_NOTES,
  PROUD,
  WHEN,
  WISH,
  WORK,
  XMAS_CHARS,
  xmasImage,
  type XmasCode,
} from "@/components/xmas/letter";
import type { Item } from "@/lib/quizTypes";

/**
 * 협업용 컨셉 설명 — 미리보기 페이지 아래에 붙는다.
 * 구간별 캐릭터 · 질문별 편지 문장 · 장부 계산을 **실제 데이터(질문지 JSON · letter.ts)에서 그대로** 읽어 보여 준다.
 * 문구를 여기에 따로 적지 않는 이유 — 편지를 고치면 설명도 같이 바뀌어야 해서.
 */

const BANDS: { label: string; solo: XmasCode; crew: XmasCode }[] = [
  { label: "0 ~ 150km", solo: "kevin", crew: "snowman" },
  { label: "150 ~ 500km", solo: "grinch", crew: "gingerbread" },
  { label: "500 ~ 1,000km", solo: "nutcracker", crew: "elf" },
  { label: "1,000 ~ 2,000km", solo: "scrooge", crew: "rudolph" },
  { label: "2,000km ~", solo: "jack", crew: "santa" },
];

export function Concept({ items, onPick }: { items: Item[]; onPick: (code: XmasCode) => void }) {
  const byId = new Map(items.map((it) => [it.linkId, it]));
  const opts = (id: string) => byId.get(id)?.options ?? [];
  const qText = (id: string) => byId.get(id)?.text ?? "";

  const parts: { no: string; title: string; from: string; rows: [string, string][]; note?: string }[] = [
    {
      no: "①",
      title: "거리 문단",
      from: qText("xmas_km"),
      rows: CONV_RULES,
      note: "「올해 3,100km.」처럼 숫자로 시작하고, 거리에 맞는 비유를 붙여요.",
    },
    {
      no: "②",
      title: "일과 러닝 문단",
      from: `${qText("xmas_work")} + ${qText("xmas_when")}`,
      rows: [
        ...opts("xmas_work").map((o): [string, string] => [o.text, WORK[o.oid] ?? ""]),
        ...opts("xmas_when").map((o): [string, string] => [o.text, WHEN[o.oid] ?? ""]),
      ],
      note: "두 답을 이어 한 문장으로 써요 — 예) 「정신없이 바쁜 한 해였는데도 퇴근하고 불 꺼진 길을 달린 날이 그만큼 쌓였네요.」",
    },
    {
      no: "③",
      title: "가장 힘들었던 순간",
      from: qText("xmas_hard"),
      rows: opts("xmas_hard").map((o) => [o.text, HARD[o.oid] ?? ""]),
    },
    {
      no: "④",
      title: "가장 뿌듯했던 순간 + 캐릭터 한마디",
      from: qText("xmas_proud"),
      rows: opts("xmas_proud").map((o) => [o.text, PROUD[o.oid] ?? ""]),
      note: "뒤에 캐릭터마다 다른 한마디가 이어져요(아래 캐릭터 표의 따옴표 문장).",
    },
    {
      no: "⑤",
      title: "내년 소원",
      from: qText("xmas_wish"),
      rows: opts("xmas_wish").map((o) => [o.text, WISH[o.oid] ?? ""]),
    },
  ];

  return (
    <section className="xm-doc" aria-labelledby="xm-doc-h">
      <p className="xm-doc-eyebrow">Concept</p>
      <h2 id="xm-doc-h">산타가 정산해주는 2026 런말정산</h2>
      <p className="xm-doc-lead">
        올 한 해 <b>일과 러닝을 함께 해낸 사람</b>에게, 크리스마스 캐릭터가 손편지 카드를 보내요. 달린 거리와 함께 뛴 방식으로 보내는 캐릭터가
        정해지고, 나머지 답으로 편지 내용이 한 사람을 위해 쓰여요. 연말정산을 러닝으로 바꾼 「런말정산」 장부도 카드 안에 함께 들어 있어요.
      </p>

      <h3>흐름</h3>
      <ol className="xm-doc-flow">
        <li>
          <b>질문 7개</b> — 거리(숫자 입력) · 누구랑 · 언제 · 일 · 힘들었던 순간 · 뿌듯했던 순간 · 내년 소원
        </li>
        <li>
          <b>빨간 봉투</b> — 금색 실링왁스로 봉해진 봉투. 누르면 편지 칼이 왁스 밑을 저며 떼고, 왁스가 붙은 뚜껑이 젖혀져요
        </li>
        <li>
          <b>카드 앞면</b> — 캐릭터마다 화풍이 다른 크리스마스 카드 그림 + 올해 거리
        </li>
        <li>
          <b>카드를 펼치면</b> — 오른쪽 면은 캐릭터가 손으로 쓴 편지, 왼쪽 면은 산타의 정산 장부 「Nice List」와 캐릭터 이름 도장
        </li>
      </ol>

      <h3>누가 카드를 보내나요 — 거리 구간 × 혼자/같이</h3>
      <p className="xm-doc-sub">
        「{qText("xmas_km")}」와 「{qText("xmas_with")}」 두 답으로 10명 중 한 명이 정해져요. 그림을 누르면 위에서 그 캐릭터의 카드가 열려요.
      </p>
      <div className="xm-doc-bands">
        <div className="xm-doc-bandhead" aria-hidden="true">
          <span />
          <span>혼자 달렸어요</span>
          <span>같이 달렸어요</span>
        </div>
        {BANDS.map((b) => (
          <div key={b.label} className="xm-doc-band">
            <div className="xm-doc-km">{b.label}</div>
            {([b.solo, b.crew] as const).map((code, i) => {
              const c = XMAS_CHARS[code];
              return (
                <button key={code} type="button" className="xm-doc-char" onClick={() => onPick(code)}>
                  <img src={xmasImage(code)} alt="" />
                  <span className="xm-doc-char-body">
                    <span className="xm-doc-char-tag">{i === 0 ? "혼자" : "같이"}</span>
                    <b>
                      {c.sign} {c.name}
                    </b>
                    <span className="xm-doc-gear">{c.gear.join(" · ")}</span>
                    <span className="xm-doc-line">“{c.line}”</span>
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <h3>편지는 어떻게 쓰이나요</h3>
      <p className="xm-doc-sub">
        편지는 「Dear 이름,」으로 시작해 아래 다섯 문단을 순서대로 잇고, 「From. 캐릭터」와 캐릭터별 P.S.로 끝나요. 이름은 회원 닉네임이 기본이고 본인이
        고칠 수 있어요.
      </p>
      <div className="xm-doc-parts">
        {parts.map((p) => (
          <div key={p.no} className="xm-doc-part">
            <div className="xm-doc-part-h">
              <span>{p.no}</span>
              <b>{p.title}</b>
              <em>← {p.from}</em>
            </div>
            <dl>
              {p.rows.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            {p.note ? <p className="xm-doc-note">{p.note}</p> : null}
          </div>
        ))}
        <div className="xm-doc-part">
          <div className="xm-doc-part-h">
            <span>✉</span>
            <b>맺음 — From. + P.S.</b>
            <em>← 캐릭터</em>
          </div>
          <dl>
            {(Object.keys(XMAS_CHARS) as XmasCode[]).map((code) => (
              <div key={code}>
                <dt>
                  {XMAS_CHARS[code].sign} {XMAS_CHARS[code].name}
                </dt>
                <dd>P.S. {XMAS_CHARS[code].ps}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <h3>런말정산 장부 (카드 왼쪽 면)</h3>
      <p className="xm-doc-sub">거리 하나로 계산해요. 산타가 손으로 적은 「Nice List」에 점선으로 이어 적고, 아래에 캐릭터 이름 도장을 찍어요.</p>
      <dl className="xm-doc-ledger">
        {LEDGER_NOTES.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
