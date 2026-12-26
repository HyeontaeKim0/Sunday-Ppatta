import type { SVGProps } from "react";

/**
 * 하단 탭에서 선택된 탭에 쓰는 속이 찬 아이콘. lucide는 선 아이콘만 있어서 같은 모양을 직접 그렸다.
 * 안쪽 무늬는 하단 탭 배경(흰색)으로 파낸 것처럼 보이게 white 선으로 그린다.
 */
const base: SVGProps<SVGSVGElement> = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "currentColor",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
};

const cut = { stroke: "white", fill: "none" } as const;

export function CalendarFilledIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M8 2v4M16 2v4" fill="none" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" {...cut} />
      <path
        d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"
        {...cut}
      />
    </svg>
  );
}

export function ClipboardFilledIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <rect
        width="8"
        height="4"
        x="8"
        y="2"
        rx="1"
        ry="1"
        stroke="white"
        strokeWidth={1.5}
      />
      <path d="M9 12h6M9 16h4" {...cut} />
    </svg>
  );
}

export function MapPinFilledIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
      <circle cx="12" cy="10" r="3" fill="white" stroke="none" />
    </svg>
  );
}

export function UserPenFilledIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M3 21v-2a4 4 0 0 1 4-4h4.5l-2.2 6z" />
      <circle cx="10" cy="7" r="4" />
      <path
        d="M21.378 16.626a1 1 0 0 0-3.004-3.004l-4.01 4.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"
        stroke="white"
        strokeWidth={1.4}
      />
    </svg>
  );
}

export function TicketFilledIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
      <path d="M13 5v2M13 11v2M13 17v2" {...cut} />
    </svg>
  );
}
