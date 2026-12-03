-- Link clicks on www.havesomecode.io, counted per Paris day. No cookie, IP or user agent.
CREATE TABLE clicks (
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  target TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, path, target)
);
