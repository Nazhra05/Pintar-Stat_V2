import { sql } from "drizzle-orm";
import type { Database } from "@/infrastructure/db/client";

export type OpdStanding = { id: string; name: string; score: number; rank: number };

export async function getOpdRankingThisMonth(db: Database, now: Date): Promise<OpdStanding[]> {
  const nowTs = sql`${now.toISOString()}::timestamptz`;
  const result = await db.execute(sql`
    select o.id, o.name,
      count(distinct u.id)::int as user_count,
      count(sc.id)::int as done_count
    from opds o
    left join users u on u.opd_id = o.id and u.status = 'approved'
    left join step_completions sc on sc.user_id = u.id
      and date_trunc('month', sc.completed_at at time zone 'Asia/Jakarta')
        = date_trunc('month', ${nowTs} at time zone 'Asia/Jakarta')
    group by o.id, o.name
  `);

  // Placeholder formula until the BPS ranking weights exist (FR-04).
  const scored = result.rows
    .map((r) => ({
      id: r.id as string,
      name: r.name as string,
      score:
        (r.user_count as number) === 0
          ? 0
          : (r.done_count as number) / (r.user_count as number),
    }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, "en"));

  return scored.map((o, i) => ({ ...o, rank: i + 1 }));
}

export async function getOpdRankThisMonth(db: Database, opdId: string, now: Date) {
  const ranking = await getOpdRankingThisMonth(db, now);
  const index = ranking.findIndex((o) => o.id === opdId);
  return { rank: index + 1, total: ranking.length };
}
