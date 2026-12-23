/** 층 필터 칩. floor가 빈 문자열이면 "전체 층". */
export default function FloorChips({
  floors,
  floor,
  onChange,
}: {
  floors: string[];
  floor: string;
  onChange: (floor: string) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="층"
      className="-mx-4 flex gap-1.5 mt-1 overflow-x-auto px-4 md:mx-0 md:px-0 [scrollbar-width:none]"
    >
      {["", ...floors].map((value) => (
        <button
          key={value || "all"}
          type="button"
          role="tab"
          aria-selected={floor === value}
          onClick={() => onChange(value)}
          className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold ${
            floor === value
              ? "border-signature bg-signature text-white"
              : "border-[#d4d4d4] bg-white text-[#6b7684]"
          }`}
        >
          {value || "전체 층"}
        </button>
      ))}
    </div>
  );
}
