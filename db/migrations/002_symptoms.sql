-- 「症状」項目を追加するためのマイグレーション
-- 本番（Neon）の SQL Editor で、新しいコードを公開する「前」に1回だけ実行してください。
-- 何度実行しても結果は同じになるように書いています（既存データは削除・変更しません）。

-- 1. セッションごとの症状（複数）を入れる列を追加する。過去の記録は空のままになります
alter table sessions
  add column if not exists symptoms text[] not null default '{}';

-- 2. 過去に入力した症状の候補（プルダウンに出す一覧）を保存するテーブルを作る
create table if not exists symptom_menu (
  id serial primary key,
  user_id integer not null references users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  unique (user_id, name)
);
create index if not exists idx_symptom_menu_user_id on symptom_menu(user_id);
