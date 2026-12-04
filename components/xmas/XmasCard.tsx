"use client";

import { useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { XMAS_CHARS, composeLetter, fmt, ledgerRows, xmasImage, type XmasAnswers, type XmasCode } from "./letter";

/**
 * 런말정산 크리스마스 카드 — 봉투 → 카드(왼쪽 면 정산 장부 · 오른쪽 면 편지).
 *
 * 실제 카드를 받는 순서를 그대로 밟는다.
 *   1. 빨간 봉투 뒷면(넓은 삼각 뚜껑). 뚜껑 끝을 금색 실링왁스가 붙잡고 있다. 몸통 위쪽의 V자 입구는 뚜껑에 가려 있다
 *   2. 봉투를 누르면 편지 칼(레터 오프너)이 나타나 뚜껑 안쪽(뚜껑과 몸통 사이)으로 날을 밀어 넣으며
 *      왼쪽 아래에서 오른쪽 위로 왁스 밑을 저민다. 손잡이는 오른쪽 아래, 날끝은 왼쪽 위
 *   3. 왁스는 뚜껑에 붙은 채로 뚜껑이 위로 젖혀진다(안쪽은 안지). 카드는 봉투에 가로로 눕혀 들어 있다가
 *      빠져나오면서 세로로 돌아 선다
 *   4. 카드 앞면을 누르면 책처럼 펼쳐진다. 오른쪽 면에 손글씨 편지, 왼쪽 면에 정산 장부(Nice List)
 *      — 편지는 카드 안쪽에 바로 쓰여 있다(속지 없음). 카드 비율은 접었을 때 그대로 — 글이 길면 글씨를 줄여 맞춘다
 *      — 좁은 화면: 누르면 끝까지 펼친 뒤 반대로 접어(앞면이 뒤로) 편지 면이 앞에 온다.
 *        한 번 더 누르면 카드가 뒤집혀 장부 면이 보이고, 그다음부터는 러닝 노트처럼 옆으로 밀어 뒤집는다
 * → my-obsidian-vault / 50-Plans/M 크리스마스 러너.md
 */

type Stage = "sealed" | "slicing" | "opening" | "pulling" | "card";

/** 펼쳤을 때 두 면을 나란히 놓을 수 있는 최소 너비 */
const SPREAD_MIN = 600;

export function XmasCard({
  code,
  answers,
  name,
  startOpen = false,
}: {
  code: XmasCode;
  answers: XmasAnswers;
  name: string;
  /** 봉투를 건너뛰고 카드부터 (다시 볼 때) */
  startOpen?: boolean;
}) {
  const c = XMAS_CHARS[code];
  const to = name.trim() || "러너";
  const [stage, setStage] = useState<Stage>(startOpen ? "card" : "sealed");
  const [opened, setOpened] = useState(false);
  /** 좁은 화면 — 반대로 접은 카드를 뒤집은 각도(180의 배수) */
  const [rot, setRot] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 320, spread: false });

  // 카드 한 면의 너비 — 넓으면 펼친 두 면이 나란히, 좁으면 한 면만 크게
  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const fit = () => {
      const W = el.clientWidth;
      const spread = W >= SPREAD_MIN;
      const w = spread ? Math.min(350, Math.floor((W - 12) / 2)) : Math.max(240, Math.min(360, Math.floor(W - 8)));
      setBox((b) => (b.w === w && b.spread === spread ? b : { w, spread }));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const openEnvelope = useCallback(() => {
    if (stage !== "sealed") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStage("card");
      return;
    }
    setStage("slicing");
    window.setTimeout(() => setStage("opening"), 1500);
    window.setTimeout(() => setStage("pulling"), 2650);
    window.setTimeout(() => setStage("card"), 4050);
  }, [stage]);

  const letter = useMemo(() => composeLetter(code, answers), [code, answers]);
  const toggle = () => {
    setOpened((o) => !o);
    setRot(0);
  };
  const showingLedger = Math.round(Math.abs(rot) / 180) % 2 === 1;

  return (
    <div className="xm-wrap" ref={wrapRef} style={{ ["--acc" as string]: c.acc }}>
      <p className="xm-hint" aria-live="polite">
        {stage === "sealed"
          ? "북극에서 카드가 도착했어요. 봉투를 눌러 편지 칼로 열어요."
          : stage !== "card"
            ? " "
            : opened
              ? box.spread
                ? "오른쪽은 편지, 왼쪽은 올해의 런말정산이에요."
                : showingLedger
                  ? "옆으로 밀거나 누르면 다시 편지가 보여요."
                  : "한 번 더 누르면 뒷면(런말정산)이 보여요. 옆으로 밀어도 뒤집혀요."
              : `${c.name}에게서 온 카드예요. 카드를 눌러 펼쳐요.`}
      </p>

      {stage !== "card" ? (
        <Envelope stage={stage} art={xmasImage(code)} onOpen={openEnvelope} />
      ) : (
        <>
          <CardScene code={code} answers={answers} to={to} letter={letter} w={box.w} spread={box.spread} opened={opened} onToggle={toggle} rot={rot} setRot={setRot} />
          {opened ? (
            <div className="xm-actions">
              <button type="button" className="xm-btn xm-btn--ghost" onClick={toggle}>
                카드 닫기
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

/* ── 카드 ───────────────────────────────────────── */

function CardScene({
  code,
  answers,
  to,
  letter,
  w,
  spread,
  opened,
  onToggle,
  rot,
  setRot,
}: {
  code: XmasCode;
  answers: XmasAnswers;
  to: string;
  letter: ReturnType<typeof composeLetter>;
  w: number;
  spread: boolean;
  opened: boolean;
  onToggle: () => void;
  rot: number;
  setRot: React.Dispatch<React.SetStateAction<number>>;
}) {
  const c = XMAS_CHARS[code];
  const h = Math.round(w * 1.56);
  const letterRef = useRef<HTMLDivElement>(null);
  // 카드 비율은 그대로 — 편지가 넘치면 글씨를 줄여 한 면에 맞춘다
  const base = Math.min(19.5, Math.max(15, w * 0.054));
  const [fs, setFs] = useState(base);
  useLayoutEffect(() => setFs(base), [base, letter]);
  useLayoutEffect(() => {
    const el = letterRef.current;
    if (!el) return;
    const need = el.scrollHeight;
    if (need > h + 1 && fs > 11.5) setFs(Math.max(11.5, fs * Math.sqrt(h / need) * 0.985));
  }, [fs, h]);

  const ledger = <Ledger to={to} code={code} answers={answers} />;

  // ── 좁은 화면의 손가락 — 누르면 펼치기/뒤집기, 옆으로 밀면 뒤집기(러닝 노트 NoteDeck 와 같은 규칙) ──
  const gesture = useRef<{ x: number; y: number; id: number; horiz: boolean | null } | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const flipDeg = drag === null ? 0 : Math.sign(drag) * Math.min(180, (Math.abs(drag) / w) * 180);
  const mobile = !spread;
  const onDown = (e: React.PointerEvent) => {
    if (!mobile) return;
    gesture.current = { x: e.clientX, y: e.clientY, id: e.pointerId, horiz: null };
  };
  const onMove = (e: React.PointerEvent) => {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (g.horiz === null && Math.hypot(dx, dy) > 8) {
      g.horiz = Math.abs(dx) > Math.abs(dy);
      if (g.horiz && opened) {
        try {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } catch {
          /* 이미 끝난 포인터 — 끌기는 그대로 이어 간다 */
        }
      }
    }
    if (g.horiz && opened) setDrag(dx);
  };
  const onUp = (e: React.PointerEvent, cancelled = false) => {
    const g = gesture.current;
    gesture.current = null;
    setDrag(null);
    if (!g || g.id !== e.pointerId || cancelled) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (Math.hypot(dx, dy) < 8) {
      if (!opened) onToggle();
      else setRot((v) => v - 180);
      return;
    }
    if (!opened || !g.horiz) return;
    if (dx < -w * 0.3) setRot((v) => v - 180);
    else if (dx > w * 0.3) setRot((v) => v + 180);
  };

  return (
    <div
      className="xm-scene"
      data-opened={opened}
      data-spread={spread}
      data-drag={drag !== null ? "true" : undefined}
      style={{ ["--w" as string]: `${w}px`, ["--h" as string]: `${h}px`, height: h, width: spread ? w * 2 : w }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={(e) => onUp(e)}
      onPointerCancel={(e) => onUp(e, true)}
    >
      <div className="xm-card" style={mobile ? { transform: `rotateY(${rot + flipDeg}deg)` } : undefined}>
        <div className="xm-inside">
          <div className="xm-letter" ref={letterRef} style={{ fontSize: fs }}>
            <div className="xm-txt-to">
              <em>Dear</em> {to},
            </div>
            {letter.paragraphs.map((p, i) => (
              <p key={i} style={{ ["--i" as string]: i }}>
                {p}
              </p>
            ))}
            <div className="xm-txt-from">{letter.from}</div>
            <div className="xm-txt-ps">{letter.ps}</div>
          </div>
        </div>
        {/* 종이 두께 — 안쪽 장의 뒷면과 네 옆면 */}
        <div className="xm-in-back" aria-hidden="true" />
        <Edges leaf="in" />

        <div
          className="xm-cover"
          onClick={mobile ? undefined : onToggle}
          role="button"
          tabIndex={0}
          aria-label={opened ? "카드 닫기" : "카드 펼치기"}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              if (mobile && opened) setRot((v) => v - 180);
              else onToggle();
            }
          }}
        >
          <div className="xm-face">
            <div className="xm-art">
              <img src={xmasImage(code)} alt={`${c.name} 크리스마스 카드 그림`} />
              <span className="xm-km">2026 · {fmt(answers.km)} km</span>
            </div>
            <div className="xm-band">
              <div className="xm-mc">Merry Christmas</div>
              <div className="xm-sub">and a Happy New Year</div>
            </div>
          </div>
          <div className="xm-cback">{ledger}</div>
          <Edges leaf="cover" />
        </div>
      </div>
    </div>
  );
}

/**
 * 산타의 정산 장부 — 영수증 대신 카드 왼쪽 면에 손으로 적은 「Nice List」.
 * 줄마다 점선으로 이어 값을 적고, 맨 아래 올해의 선물과 캐릭터 이름 도장.
 */
function Ledger({ to, code, answers }: { to: string; code: XmasCode; answers: XmasAnswers }) {
  const c = XMAS_CHARS[code];
  return (
    <div className="xm-ledger" aria-label="올해의 런말정산">
      <div className="xm-lg-title">Nice List</div>
      <div className="xm-lg-sub">2026 런말정산 · {to}</div>
      <div className="xm-lg-total">
        <span>올해 달린 거리</span>
        <b>{fmt(answers.km)} km</b>
      </div>
      <ul className="xm-lg-rows">
        {ledgerRows(answers).map(([k, v]) => (
          <li key={k}>
            <span>{k}</span>
            <i aria-hidden="true" />
            <span>{v}</span>
          </li>
        ))}
      </ul>
      <div className="xm-lg-gift">
        <span>올해의 선물</span>
        <b>체력 +{fmt(answers.km)}</b>
      </div>
      <div className="xm-lg-foot">
        <span>정산한 이 · {c.name}</span>
        <NameSeal name={c.name} />
      </div>
    </div>
  );
}

/**
 * 이름 도장 — 러닝 자격증 도장과 같은 모양(굵은 명조 · 네모 테두리 · 잉크가 덜 묻은 결).
 * 글자 수를 짝수로 맞춘다: 두 글자는 「지인(之印)」, 세 · 다섯 글자는 「인」을 붙인다.
 */
function NameSeal({ name }: { name: string }) {
  let chars = [...name.replace(/\s/g, "")];
  if (chars.length === 2) chars = [...chars, "지", "인"];
  else if (chars.length % 2 === 1) chars = [...chars, "인"];
  const cols = chars.length <= 4 ? 2 : 3;
  return (
    <span className="xm-lg-seal" style={{ ["--cols" as string]: cols }} role="img" aria-label={`${name} 도장`}>
      {chars.map((ch, i) => (
        <span key={i}>{ch}</span>
      ))}
    </span>
  );
}

/* ── 봉투 ───────────────────────────────────────── */

function Envelope({ stage, art, onOpen }: { stage: Stage; art: string; onOpen: () => void }) {
  return (
    <div
      className="xm-env"
      data-stage={stage}
      role="button"
      tabIndex={0}
      aria-label="편지 칼로 봉투 열기"
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
    >
      <div className="xm-env-inner" />
      {/* 카드 — 봉투에 가로로 눕혀 들어 있다(세로 카드라서). 빼낼 때 돌아 서며 나온다 */}
      <div className="xm-env-card">
        <div className="xm-env-card-art" style={{ backgroundImage: `url(${art})` }} />
        <div className="xm-env-card-mc">Merry Christmas</div>
      </div>
      {/* 몸통 — 위가 V자로 파인 주머니. 닫혀 있으면 V는 뚜껑에 가려지고, 열면 V 너머로 안지와 카드가 보인다 */}
      <div className="xm-env-body">
        <div />
      </div>
      {/* 칼은 몸통 위 · 뚜껑 밑 — 날이 뚜껑 안쪽으로 들어가면 가려진다 */}
      <LetterOpener />
      <div className="xm-env-flap">
        <div className="xm-env-flap-front">
          <div className="xm-env-flap-paper">
            <div className="xm-env-mc">Merry Christmas</div>
          </div>
          {/* 왁스는 뚜껑에 붙어 있다 — 뚜껑과 같이 젖혀진다 */}
          <div className="xm-seal-wrap" aria-hidden="true">
            <WaxSeal />
          </div>
        </div>
        <div className="xm-env-flap-back" />
        {/* 왁스 아랫면 — 뚜껑을 젖히면 왁스는 바깥면에 붙어 뒤로 넘어가고, 뚜껑 끝 밖으로 나와 있던 부분만 위로 보인다 */}
        <div className="xm-seal-under" aria-hidden="true">
          <WaxSeal under />
        </div>
      </div>
    </div>
  );
}

/**
 * 편지 칼(레터 오프너) — 은색 날 + 장식 있는 황동 손잡이(아이 손가락 굵기).
 * 요소의 오른쪽 가운데가 칼끝이다(회전 · 이동의 기준점).
 */
function LetterOpener() {
  const id = useId().replace(/:/g, "");
  return (
    <svg className="xm-knife" viewBox="0 0 300 56" aria-hidden="true">
      <defs>
        <linearGradient id={`blade-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6f8fa" />
          <stop offset=".45" stopColor="#cdd2d8" />
          <stop offset=".55" stopColor="#9aa1a9" />
          <stop offset="1" stopColor="#e1e5e9" />
        </linearGradient>
        <linearGradient id={`brass-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7df98" />
          <stop offset=".5" stopColor="#c28f33" />
          <stop offset="1" stopColor="#7a5413" />
        </linearGradient>
      </defs>
      {/* 날 — 넓적한 양날, 끝으로 갈수록 가늘어진다 */}
      <path d="M112 15 L276 23 Q300 28 276 33 L112 41 Z" fill={`url(#blade-${id})`} stroke="#7d848c" strokeWidth=".8" />
      <path d="M112 28 L288 28" stroke="#ffffff" strokeOpacity=".75" strokeWidth="1.2" />
      {/* 코등이 */}
      <rect x="100" y="6" width="14" height="44" rx="4" fill={`url(#brass-${id})`} stroke="#6b4a10" strokeWidth=".8" />
      {/* 손잡이 — 아이 손가락 굵기, 감긴 장식 */}
      <path d="M18 16 Q6 28 18 40 L100 42 L100 14 Z" fill={`url(#brass-${id})`} stroke="#6b4a10" strokeWidth=".8" />
      {[32, 48, 64, 80].map((x) => (
        <path key={x} d={`M${x} 15 q6 13 0 26`} fill="none" stroke="#6b4a10" strokeOpacity=".55" strokeWidth="1.6" />
      ))}
      <circle cx="13" cy="28" r="11" fill={`url(#brass-${id})`} stroke="#6b4a10" strokeWidth=".8" />
      <circle cx="10" cy="24" r="3" fill="#fff6d0" opacity=".7" />
    </svg>
  );
}

/** 카드 한 장의 옆면 넷 — 두께(--t)만큼 세운 띠. 앞면 장은 z 0~t, 안쪽 장은 z -t~0 */
function Edges({ leaf }: { leaf: "in" | "cover" }) {
  return (
    <>
      {(["l", "r", "t", "b"] as const).map((side) => (
        <span key={side} className={`xm-edge xm-edge-${side} xm-edge--${leaf}`} aria-hidden="true" />
      ))}
    </>
  );
}

/**
 * 금색 실링왁스 — 녹은 왁스가 퍼진 매끈한 가장자리, 도장이 눌린 오목한 원, 그 안에 전나무 문양.
 * 볼록한 광택은 SVG 조명 필터로 낸다(가장자리를 흐린 알파를 높이로 쓴다).
 */
function WaxSeal({ under = false }: { under?: boolean }) {
  const id = useId().replace(/:/g, "");
  const g = (n: string) => `${n}-${id}`;
  const emblem = (
    <>
      {/* 전나무 — 세 단 + 별 + 줄기 */}
      <path d="M60 38 C63 44 67 48 71 50 C68 51 66 51 64 51 C67 56 72 60 77 62 C73 63 70 63 66 63 C70 68 75 72 81 74 C74 76 67 76 60 76 C53 76 46 76 39 74 C45 72 50 68 54 63 C50 63 47 63 43 62 C48 60 53 56 56 51 C54 51 52 51 49 50 C53 48 57 44 60 38 Z" />
      <rect x="56.6" y="76" width="6.8" height="7" rx="1" />
      <path d="M60 28.5 l1.9 4.2 4.6 .4 -3.5 3 1.1 4.5 -4.1 -2.4 -4.1 2.4 1.1 -4.5 -3.5 -3 4.6 -.4 Z" />
    </>
  );
  return (
    <svg className="xm-seal" viewBox="0 0 120 120">
      <defs>
        <radialGradient id={g("base")} cx="40%" cy="34%" r="72%">
          <stop offset="0" stopColor="#f7df97" />
          <stop offset=".42" stopColor="#d7a849" />
          <stop offset=".8" stopColor="#a9791f" />
          <stop offset="1" stopColor="#7c5413" />
        </radialGradient>
        <radialGradient id={g("well")} cx="62%" cy="66%" r="70%">
          <stop offset="0" stopColor="#e9c46d" />
          <stop offset=".6" stopColor="#c19137" />
          <stop offset="1" stopColor="#9a6c1c" />
        </radialGradient>
        <linearGradient id={g("bevel")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5a3a08" stopOpacity=".85" />
          <stop offset=".48" stopColor="#5a3a08" stopOpacity="0" />
          <stop offset=".55" stopColor="#fff3c6" stopOpacity="0" />
          <stop offset="1" stopColor="#fff3c6" stopOpacity=".95" />
        </linearGradient>
        <filter id={g("gloss")} x="-15%" y="-15%" width="130%" height="130%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="4.2" result="b" />
          <feSpecularLighting in="b" surfaceScale="7" specularConstant="1.05" specularExponent="24" lightingColor="#fff6d6" result="s">
            <feDistantLight azimuth="225" elevation="48" />
          </feSpecularLighting>
          <feComposite in="s" in2="SourceAlpha" operator="in" result="si" />
          <feComposite in="SourceGraphic" in2="si" operator="arithmetic" k1="0" k2="1" k3=".75" k4="0" />
        </filter>
      </defs>
      {under ? (
        /* 칼로 떠낸 아랫면 — 문양 없이 평평하고 조금 어둡다 */
        <g filter={`url(#${g("gloss")})`}>
          <path d={WAX_BLOB} fill={`url(#${g("well")})`} />
          <path d={WAX_BLOB} fill="#6b470f" opacity=".28" />
        </g>
      ) : (
      <g filter={`url(#${g("gloss")})`}>
        <path d={WAX_BLOB} fill={`url(#${g("base")})`} />
        {/* 도장이 눌린 오목한 원 */}
        <circle cx="60" cy="60" r="31" fill={`url(#${g("well")})`} />
        <circle cx="60" cy="60" r="31" fill="none" stroke={`url(#${g("bevel")})`} strokeWidth="2.6" />
        <circle cx="60" cy="60" r="27.2" fill="none" stroke="#7d5614" strokeWidth=".7" opacity=".55" />
        {/* 문양 — 밝은 쪽(오른쪽 아래)과 어두운 쪽(왼쪽 위) 모서리를 따로 그려 눌린 자국처럼 */}
        <g fill="#fff0bf" opacity=".85" transform="translate(.9 .9)">{emblem}</g>
        <g fill="#5a3a08" opacity=".75" transform="translate(-.8 -.8)">{emblem}</g>
        <g fill="#b98a31">{emblem}</g>
      </g>
      )}
    </svg>
  );
}

/** 왁스 가장자리 — 원 둘레를 흔든 점을 곡선으로 이은 고정 모양(렌더할 때마다 같다) */
const WAX_BLOB = (() => {
  const n = 13;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const r = 47 + Math.sin(i * 2.3 + 0.7) * 3.4 + Math.cos(i * 3.7) * 2.2 + (i === 4 ? 4.5 : 0) + (i === 10 ? 3 : 0);
    return [60 + Math.cos(a) * r, 60 + Math.sin(a) * r];
  });
  // Catmull-Rom → 베지어
  const f = (v: number) => v.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + " Z";
})();
