import { sql } from "drizzle-orm";
import { rankOpds, type OpdStanding } from "@/domain/beranda/standings";
import type { Database } from "@/infrastructure/db/client";

export async function getOpdRankingThisMonth(db: Database, now: Date): Promise<readonly OpdStanding[]> {
  const nowTs = sql`${now.toISOString()}::timestamptz`;
  const result = await db.execute(sql`
    select o.id, o.slug, o.name,
      count(distinct u.id)::int as agents,
      count(sc.id)::int as done,
      extract(epoch from max(sc.completed_at))::float8 as last_at
    from opds o
    left join users u on u.opd_id = o.id and u.status = 'approved'
    left join step_completions sc on sc.user_id = u.id
      and date_trunc('month', sc.completed_at at time zone 'Asia/Jakarta')
        = date_trunc('month', ${nowTs} at time zone 'Asia/Jakarta')
    where o.kind = 'opd'
    group by o.id, o.slug, o.name
  `);

  return rankOpds(
    result.rows.map((r) => ({
      id: r.id as string,
      slug: r.slug as string,
      name: r.name as string,
      agents: r.agents as number,
      done: r.done as number,
      lastAt: r.last_at as number | null,
    })),
  );
}

export async function getOpdRankThisMonth(db: Database, opdId: string, now: Date) {
  const ranking = await getOpdRankingThisMonth(db, now);
  return { rank: ranking.find((o) => o.id === opdId)?.rank ?? null, total: ranking.length };
}
