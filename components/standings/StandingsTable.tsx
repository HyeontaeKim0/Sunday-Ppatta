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
}: {
  rows: StandingRow[];
  myTeam?: string;
}) {
  const leader = rows[0];

  return (
    <div className="overflow-hidden rounded-xl border border-[#e8eaee] bg-white">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#e8eaee] text-xs text-[#6b7684]">
            <th className="w-9 py-2.5 pl-3 text-left font-medium">순위</th>
            <th className="py-2.5 text-left font-medium">팀</th>
            <th className="w-9 py-2.5 text-right font-medium">승</th>
            <th className="w-9 py-2.5 text-right font-medium">패</th>
            <th className="w-9 py-2.5 text-right font-medium">무</th>
            <th className="w-14 py-2.5 text-right font-medium">승률</th>
            <th className="w-12 py-2.5 pr-3 text-right font-medium">게임차</th>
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
                  mine
                    ? { backgroundColor: `${team.color}14` }
                    : undefined
                }
                className="border-b border-[#f1f2f4] last:border-b-0"
              >
                <td className="py-2.5 pl-3 font-bold tabular-nums">
                  {index + 1}
                </td>
                <td className="py-2.5">
                  <span className="flex items-center gap-2">
                    <TeamMark team={team.code} size={28} />
                    <span className="font-semibold">{team.short}</span>
                  </span>
                </td>
                <td className="py-2.5 text-right tabular-nums">{row.wins}</td>
                <td className="py-2.5 text-right tabular-nums">{row.losses}</td>
                <td className="py-2.5 text-right tabular-nums">{row.draws}</td>
                <td className="py-2.5 text-right font-semibold tabular-nums">
                  {winRate(row).toFixed(3)}
                </td>
                <td className="py-2.5 pr-3 text-right tabular-nums text-[#6b7684]">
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
