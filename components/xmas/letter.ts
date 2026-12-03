/**
 * 런말정산 — 캐릭터 10명의 카드 설정과 편지 조합.
 *
 * 편지는 **답마다 미리 써 둔 문장을 이어 붙여** 만든다. 생성 AI 를 부르지 않으니
 * 할 때마다 드는 비용이 없고, 같은 답이면 언제 열어도 같은 편지다.
 * 캐릭터는 채점(rules)이 정하고, 여기서는 코드로 그림 · 색 · 말투를 고른다.
 * → my-obsidian-vault / 50-Plans/M 크리스마스 러너.md
 */

export type XmasCode =
  | "kevin"
  | "snowman"
  | "grinch"
  | "gingerbread"
  | "nutcracker"
  | "elf"
  | "scrooge"
  | "rudolph"
  | "jack"
  | "santa";

export type XmasChar = {
  name: string;
  en: string;
  band: string;
  acc: string;
  gear: [string, string, string];
  line: string;
  ps: string;
  sign: string;
};

export const XMAS_CHARS: Record<XmasCode, XmasChar> = {
  kevin: {
    name: "케빈", en: "Kevin", band: "0~150km · 혼자", acc: "#a8322a",
    gear: ["오버사이즈 헤드폰", "손목보다 큰 러닝시계", "물려받은 큰 러닝화"],
    line: "혼자서도 집을 지키며 끝까지 해낸 사람, 그게 당신이에요. 올해 거실 트레드밀은 당신 덕에 쉴 틈이 없었어요.",
    ps: "헤드폰 볼륨은 조금만 줄여요. 엄마가 부르는 소리 들리게.", sign: "🏠",
  },
  snowman: {
    name: "올라프", en: "Olaf", band: "0~150km · 같이", acc: "#c8322b",
    gear: ["가벼운 러닝화", "첫 완주 메달", "따뜻한 포옹"],
    line: "같이 뛰어 준 사람들 덕에 녹지 않고 여기까지 왔어요. 겨울에 잠깐 나와도, 나왔다는 게 중요해요.",
    ps: "따뜻한 포옹은 언제든 환영이에요. 달리고 나서 하는 포옹은 더 좋고요.", sign: "⛄",
  },
  grinch: {
    name: "그린치", en: "The Grinch", band: "150~500km · 혼자", acc: "#5f8f1c",
    gear: ["미러 러닝 선글라스", "트레일 러닝화", "형광 바람막이"],
    line: "인정하기 싫지만… 올해 당신, 꽤 멋졌어요. 투덜대며 나간 날들 덕에 심장이 세 배는 커졌을걸요.",
    ps: "선글라스는 멋으로 쓰는 거 아니에요. 진짜예요.", sign: "💚",
  },
  gingerbread: {
    name: "진저브레드맨", en: "Gingerbread Man", band: "150~500km · 같이", acc: "#b0552a",
    gear: ["아이싱 무늬 반다나", "가벼운 레이싱화", "쿠키 번호표"],
    line: "짧게, 빠르게, 다 같이! 올해 당신의 러닝은 갓 구운 쿠키처럼 바삭했어요.",
    ps: "반다나는 아이싱 무늬로 골랐어요. 잡을 테면 잡아 봐요!", sign: "🍪",
  },
  nutcracker: {
    name: "호두까기 인형", en: "The Nutcracker", band: "500~1,000km · 혼자", acc: "#a51c24",
    gear: ["금단추 러닝 조끼", "종아리 압박 슬리브", "초 단위 러닝시계"],
    line: "한 번도 흐트러지지 않은 자세와 루틴, 정중히 경례를 보냅니다. 올해 당신은 정석 그 자체였어요.",
    ps: "종아리 슬리브는 오른쪽부터. 규칙이에요.", sign: "🎖️",
  },
  elf: {
    name: "엘프", en: "Elf", band: "500~1,000km · 같이", acc: "#2f7a46",
    gear: ["하이드레이션 조끼", "줄무늬 러닝 양말", "방울 헤어밴드"],
    line: "크루 단톡방 출석 체크, 올해 당신 이름 옆엔 동그라미가 가득해요. 공방이 굴러간 건 당신 같은 사람 덕분이에요.",
    ps: "줄무늬 양말 한 켤레, 선물 자루에 몰래 넣어 뒀어요.", sign: "🧝",
  },
  scrooge: {
    name: "스크루지", en: "Ebenezer Scrooge", band: "1,000~2,000km · 혼자", acc: "#7a2a2a",
    gear: ["줄 달린 러닝시계", "러닝 선글라스", "러닝화"],
    line: "1초도 공짜로 내주지 않았다는 거, 장부에 똑똑히 적어 뒀어요. 그 깐깐함이 올해 당신을 여기까지 데려왔어요.",
    ps: "시계는 주머니에, 기록은 마음에. 흠흠.", sign: "⌚",
  },
  rudolph: {
    name: "루돌프", en: "Rudolph", band: "1,000~2,000km · 같이", acc: "#c8322b",
    gear: ["빨간 러닝 반다나", "반사 러닝 조끼", "페이서 깃발"],
    line: "올해 당신 뒤를 따라 뛴 사람이 많았어요. 맨 앞에서 길을 비춘 건 당신이었어요.",
    ps: "반다나 꼭 챙겨요. 땀이 눈에 들어가면 코만 빛나요.", sign: "🦌",
  },
  jack: {
    name: "잭 스켈레톤", en: "Jack Skellington", band: "2,000km~ · 혼자", acc: "#d06a17",
    gear: ["울트라 트레일 조끼", "호박 헤드램프", "트레킹 폴 한 쌍"],
    line: "밤이 길수록 더 멀리 갔죠. 남들이 잠든 시간에 쌓은 그 거리, 저만은 알아요.",
    ps: "폴은 두 개면 충분해요. 다리는 원래 길잖아요.", sign: "🎃",
  },
  santa: {
    name: "산타클로스", en: "Santa Claus", band: "2,000km~ · 같이", acc: "#a51c24",
    gear: ["1번 레이스 번호표", "미러 러닝 선글라스", "주렁주렁 완주 메달"],
    line: "하룻밤에 지구 한 바퀴? 당신은 1년 동안 해냈어요. 크루에게 나눠 준 응원이 올해 최고의 선물이었어요. 호호호!",
    ps: "선글라스는 썰매 탈 때도 써요. 눈이 부시거든요.", sign: "🎅",
  },
};

export const isXmasCode = (v: unknown): v is XmasCode => typeof v === "string" && v in XMAS_CHARS;
export const xmasImage = (code: XmasCode) => `/xmas/${code}.jpg`;

/** 문항 linkId — 질문지 JSON(content/quizzes/running-xmas-2026.json)과 같아야 한다 */
export const Q = {
  km: "xmas_km",
  with: "xmas_with",
  when: "xmas_when",
  work: "xmas_work",
  hard: "xmas_hard",
  proud: "xmas_proud",
  wish: "xmas_wish",
} as const;

export type XmasAnswers = {
  km: number;
  with: string | null;
  when: string | null;
  work: string | null;
  hard: string | null;
  proud: string | null;
  wish: string | null;
};

/** 저장된 답(linkId · oids · value) → 편지에 쓰는 모양 */
export function readAnswers(list: { linkId: string; oids?: string[] | null; value?: unknown }[]): XmasAnswers {
  const by = new Map(list.map((a) => [a.linkId, a]));
  const oid = (k: string) => by.get(k)?.oids?.[0] ?? null;
  const km = Number(by.get(Q.km)?.value);
  return {
    km: Number.isFinite(km) ? Math.max(0, Math.min(10000, Math.round(km))) : 0,
    with: oid(Q.with),
    when: oid(Q.when),
    work: oid(Q.work),
    hard: oid(Q.hard),
    proud: oid(Q.proud),
    wish: oid(Q.wish),
  };
}

export const fmt = (n: number, d = 0) =>
  n.toLocaleString("ko-KR", { minimumFractionDigits: d, maximumFractionDigits: d });

/** 거리 문단 — 거리를 실감 나는 비유로 바꾼다 */
export const CONV_RULES: [string, string][] = [
  ["800km 이상", "서울에서 부산까지 N번을 오간 거리예요"],
  ["84km 이상", "마라톤 풀코스를 N번 달린 거리예요"],
  ["1km 이상", "동네 한 바퀴씩 모아 만든 소중한 거리예요"],
  ["0km", "올해의 첫 1km는 아직 남아 있어요"],
];

function conv(km: number) {
  if (km >= 800) return `서울에서 부산까지 ${fmt(km / 800, 1)}번을 오간 거리예요`;
  if (km >= 84) return `마라톤 풀코스를 ${fmt(Math.floor(km / 42.195))}번 달린 거리예요`;
  if (km > 0) return "동네 한 바퀴씩 모아 만든 소중한 거리예요";
  return "올해의 첫 1km는 아직 남아 있어요";
}

export const WHEN: Record<string, string> = {
  dawn: "출근 전, 해도 안 뜬 새벽길을",
  lunch: "점심시간을 쪼개서",
  night: "퇴근하고 불 꺼진 길을",
  weekend: "한 주를 버티고 맞은 주말 아침을",
};
export const WORK: Record<string, string> = {
  busy: "정신없이 바쁜 한 해였는데도",
  ok: "일도 러닝도 제자리를 지킨 한 해,",
  rest: "숨 고르는 한 해였지만",
};
export const HARD: Record<string, string> = {
  heat: "34도 한여름에도 나갔던 거 알아요. 그날 흘린 땀은 전부 체력으로 바뀌었어요.",
  cold: "손끝이 어는 아침에 현관문을 연 용기, 그게 진짜 기록이에요.",
  injury: "다쳐서 멈췄던 시간도 올해의 일부예요. 다시 신발 끈을 묶은 게 정말 대단해요.",
  ot: "야근 다음 날 운동화 끈이 얼마나 무거운지 알아요. 그래도 나갔잖아요.",
  lazy: "나가기 싫은 마음을 이긴 날들이, 사실 올해 가장 멋진 날이었어요.",
};
export const PROUD: Record<string, string> = {
  race: "결승선을 지나던 그 순간의 당신, 정말 멋졌어요.",
  pb: "기록이 줄어든 그 순간, 저도 같이 소리 질렀어요.",
  steady: "기록보다 빛나는 건 꾸준함이에요.",
  people: "옆에서 같이 뛴 사람들, 그게 올해 받은 가장 큰 선물이었죠.",
};
export const WISH: Record<string, string> = {
  full: "내년 선물은 42.195km 결승선이에요. 거기서 기다릴게요.",
  safe: "내년 선물은 이미 정했어요. 아프지 않은 다리 두 개.",
  more: "내년엔 더 자주 만나요. 현관 앞에 러닝화 꺼내 둘게요.",
  mate: "내년엔 나란히 뛸 사람이 생기길, 옆자리 하나 비워 둘게요.",
};

/** 편지 문단 — 화면은 이 배열을 그대로 그린다(HTML 을 만들지 않는다) */
export function composeLetter(code: XmasCode, a: XmasAnswers) {
  const c = XMAS_CHARS[code];
  const work = a.work ? WORK[a.work] : null;
  const when = a.when ? WHEN[a.when] : "틈틈이";
  return {
    paragraphs: [
      `올해 ${fmt(a.km)}km. ${conv(a.km)}.`,
      `${work ? work + " " : ""}${when} 달린 날이 그만큼 쌓였네요.`,
      a.hard ? HARD[a.hard] : null,
      `${a.proud ? PROUD[a.proud] + " " : ""}${c.line}`,
      a.wish ? WISH[a.wish] : null,
    ].filter((p): p is string => !!p),
    from: `From. ${c.name} ${c.sign}`,
    ps: `P.S. ${c.ps}`,
  };
}

/** 장부 계산식 — 컨셉 설명에 그대로 보여 준다(ledgerRows 와 함께 고친다) */
export const LEDGER_NOTES: [string, string][] = [
  ["풀코스로 치면", "거리 ÷ 42.195km"],
  ["서울↔부산", "거리 ÷ 800km (왕복)"],
  ["태운 열량", "1km에 60kcal, 치킨 한 마리 2,000kcal"],
  ["닳은 러닝화", "한 켤레 600km"],
  ["비운 국밥", "30km마다 한 그릇"],
  ["야근을 이긴 날 / 루틴을 지킨 날", "110km마다 하루 · 「일이 정신없이 바빴어요」면 야근, 아니면 루틴"],
  ["올해의 선물", "체력 + 달린 거리"],
];

/** 산타의 런말정산 장부 줄 — 거리 하나에서 계산한다 */
export function ledgerRows(a: XmasAnswers): [string, string][] {
  const km = a.km;
  return [
    ["풀코스로 치면", `${fmt(km / 42.195, 1)}번`],
    ["서울↔부산", `${fmt(km / 800, 1)}번 왕복`],
    ["태운 열량", `치킨 ${fmt(Math.round((km * 60) / 2000))}마리`],
    ["닳은 러닝화", `${fmt(km / 600, 1)}켤레`],
    ["비운 국밥", `${fmt(Math.floor(km / 30))}그릇`],
    [a.work === "busy" ? "야근을 이긴 날" : "루틴을 지킨 날", `${fmt(Math.max(1, Math.floor(km / 110)))}일`],
  ];
}
