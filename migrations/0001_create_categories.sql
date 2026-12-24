CREATE TABLE categories (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL
);

INSERT INTO categories (name, sort_order) VALUES
  ('食費', 1),
  ('日用品', 2),
  ('住居', 3),
  ('水道・光熱', 4),
  ('通信', 5),
  ('交通', 6),
  ('医療', 7),
  ('娯楽', 8),
  ('その他', 9);
