import { Crown } from "lucide-react";
import TeamMark from "@/components/team/TeamMark";
import {
  gamesBehind,
  winRate,
  type StandingRow,
} from "@/lib/standings/standings";
import { findTeam } from "@/lib/utils/teams";

export default function StandingsTable({
  rows,
  myTeam,
  champion,
}: {
  rows: StandingRow[];
  myTeam?: string;
  /** 한국시리즈 우승팀. 팀 이름 옆에 왕관을 붙인다. */
  champion?: string;
}) {
  const leader = rows[0];

  return (
    <div className="overflow-hidden rounded-xl border border-[#e8eaee] bg-white">
      <table className="w-full table-fixed text-sm">
        {/* 숫자 열은 폭을 고정하고 머리글과 값을 모두 가운데 정렬한다. */}
        <colgroup>
          <col className="w-9" />
          <col />
          <col className="w-9" />
          <col className="w-9" />
          <col className="w-9" />
          <col className="w-14" />
          <col className="w-14" />
        </colgroup>
        <thead>
          <tr className="border-b border-[#e8eaee] text-xs text-[#6b7684]">
            <th className="py-2.5 pl-3 text-left font-medium"></th>
            <th className="py-2.5 pl-1 text-left font-medium"></th>
            <th className="py-2.5 text-center font-medium">승</th>
            <th className="py-2.5 text-center font-medium">패</th>
            <th className="py-2.5 text-center font-medium">무</th>
            <th className="py-2.5 text-center font-medium">승률</th>
            <th className="py-2.5 text-center font-medium">게임차</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => {
            const team = findTeam(row.team);
            if (!team) return null;
            const mine = team.code === myTeam;
            const behind = gamesBehind(leader, row);

            return (
              <tr
                key={row.team}
                style={
                  mine ? { backgroundColor: `${team.color}14` } : undefined
                }
                className="border-b border-[#f1f2f4] last:border-b-0"
              >
                <td className="py-2.5 pl-3 font-bold tabular-nums">
                  {index + 1}
                </td>
                <td className="py-2.5 pl-1">
                  <span className="flex items-center gap-1.5">
                    <TeamMark team={team.code} size={28} />
                    <span className="whitespace-nowrap font-semibold">
                      {team.short}
                    </span>
                    {team.code === champion && (
                      <Crown
                        size={14}
                        aria-label="한국시리즈 우승"
                        className="shrink-0 text-[#d99a00]"
                        fill="currentColor"
                      />
                    )}
                  </span>
                </td>
                <td className="py-2.5 text-center tabular-nums">{row.wins}</td>
                <td className="py-2.5 text-center tabular-nums">
                  {row.losses}
                </td>
                <td className="py-2.5 text-center tabular-nums">{row.draws}</td>
                <td className="py-2.5 text-center font-semibold tabular-nums">
                  {winRate(row).toFixed(3)}
                </td>
                <td className="py-2.5 text-center tabular-nums text-[#6b7684]">
                  {behind === 0 ? "-" : behind.toFixed(1)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
