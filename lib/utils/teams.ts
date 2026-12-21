/**
 * KBO 10개 팀. code는 DB와 쿠키에 저장되므로 바꾸지 않는다.
 * color는 팀 메인 컬러, color2는 서브 컬러. 메인 컬러는 사용자가 가져온 "KBO 10구단 공식 컬러" 표의 HEX,
 * 서브 컬러도 사용자가 준 구단별 컬러 표기의 HEX다(SSG는 서브가 블랙·골드 둘이라 골드만 쓴다).
 * ticketUrl은 홈팀 기준 예매처 (출처: KBO 홈페이지 티켓 안내, 2026-12-13 확인).
 */
export const TEAMS = [
  {
    code: "samsung",
    name: "삼성 라이온즈",
    mascot: "사자",
    short: "삼성",
    stadium: "대구",
    color: "#074ca1", color2: "#ffffff",
    ticketUrl: "https://www.ticketlink.co.kr/sports/baseball",
  },
  {
    code: "kia",
    name: "KIA 타이거즈",
    mascot: "호랑이",
    short: "KIA",
    stadium: "광주",
    color: "#ea0029", color2: "#1b1b1b",
    ticketUrl: "https://www.ticketlink.co.kr/sports/baseball",
  },
  {
    code: "lg",
    name: "LG 트윈스",
    mascot: "쌍둥이",
    short: "LG",
    stadium: "잠실",
    color: "#c30452", color2: "#000000",
    ticketUrl: "https://www.ticketlink.co.kr/sports/baseball",
  },
  {
    code: "doosan",
    name: "두산 베어스",
    mascot: "곰",
    short: "두산",
    stadium: "잠실",
    color: "#131230", color2: "#ed1c24",
    ticketUrl: "https://nol.yanolja.com/ticket/genre/sports",
  },
  {
    code: "kt",
    name: "KT 위즈",
    mascot: "마법사",
    short: "KT",
    stadium: "수원",
    color: "#000000", color2: "#eb1c2d",
    ticketUrl: "https://www.ticketlink.co.kr/sports/baseball",
  },
  {
    code: "ssg",
    name: "SSG 랜더스",
    mascot: "랜더",
    short: "SSG",
    stadium: "인천",
    color: "#ce0e2d", color2: "#c9a96e",
    ticketUrl: "https://ticket.ssg.com",
  },
  {
    code: "lotte",
    name: "롯데 자이언츠",
    mascot: "거인",
    short: "롯데",
    stadium: "사직",
    color: "#041e42", color2: "#d00f31",
    ticketUrl: "https://ticket.giantsclub.com",
  },
  {
    code: "hanwha",
    name: "한화 이글스",
    mascot: "독수리",
    short: "한화",
    stadium: "대전",
    color: "#ff6600", color2: "#1d1d1b",
    ticketUrl: "https://www.ticketlink.co.kr/sports/baseball",
  },
  {
    code: "nc",
    name: "NC 다이노스",
    mascot: "공룡",
    short: "NC",
    stadium: "창원",
    color: "#315288", color2: "#c4975c",
    ticketUrl: "https://ticket.ncdinos.com/login",
  },
  {
    code: "kiwoom",
    name: "키움 히어로즈",
    mascot: "영웅",
    short: "키움",
    stadium: "고척",
    color: "#820024", color2: "#17172a",
    ticketUrl: "https://nol.yanolja.com/ticket/genre/sports",
  },
] as const;

export const TEAM_COOKIE = "team";

export function findTeam(code: string | null | undefined) {
  return TEAMS.find((team) => team.code === code);
}

export type TeamCode = (typeof TEAMS)[number]["code"];

/**
 * 카드 왼쪽의 두 줄 띠. box-shadow는 둥근 모서리를 따라 말려 올라가므로
 * 배경 그라데이션으로 그려 띠가 곧게 서고 모서리에서 잘리게 한다.
 */
export function teamStripes(first: string, second: string): string {
  return `linear-gradient(to right, ${first} 0 4px, ${second} 4px 8px, transparent 8px)`;
}
