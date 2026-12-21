import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

// 症状の候補（過去に入力した症状の一覧）。介入内容メニューと同じ作り。
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "認証が必要です" }, { status: 401 });

  const rows = await sql`
    select id, name from symptom_menu where user_id = ${user.userId} order by name asc
  `;
  return NextResponse.json(rows);
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "認証が必要です" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const name = (body?.name ?? "").trim();
  if (!name) return NextResponse.json({ error: "症状名を入力してください" }, { status: 400 });

  await sql`
    insert into symptom_menu (user_id, name) values (${user.userId}, ${name})
    on conflict (user_id, name) do nothing
  `;
  const rows = await sql`
    select id, name from symptom_menu where user_id = ${user.userId} and name = ${name}
  `;
  return NextResponse.json(rows[0]);
}
