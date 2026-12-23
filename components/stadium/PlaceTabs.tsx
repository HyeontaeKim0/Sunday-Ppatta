import type { PlaceTab } from "@/lib/stadium/places";

/** 구장 내부 | 구장 주변 전환. counts가 없으면(아직 불러오는 중) 숫자를 숨긴다. */
export default function PlaceTabs({
  tab,
  counts,
  onChange,
}: {
  tab: PlaceTab;
  counts: { inside: number; outside: number } | null;
  onChange: (tab: PlaceTab) => void;
}) {
  const button = (value: PlaceTab, label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === value}
      onClick={() => onChange(value)}
      className={`flex-1 rounded-full py-1.5 text-center text-[13px] font-semibold transition-colors ${
        tab === value
          ? "bg-white text-signature shadow-sm"
          : "text-[#6b7684] hover:text-[#191f28]"
      }`}
    >
      {label}
      {counts && (
        <span className="ml-1 font-medium opacity-60">{counts[value]}</span>
      )}
    </button>
  );

  return (
    <div role="tablist" className="flex rounded-full bg-[#e8eaee] p-0.5">
      {button("inside", "구장 내부")}
      {button("outside", "구장 주변")}
    </div>
  );
}
