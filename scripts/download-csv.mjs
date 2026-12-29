import fs from "node:fs";
import path from "node:path";

import { LEAGUE_MAPPING } from "./leagues.mjs";

const now = new Date();
const JULY = 6;
const year = now.getUTCFullYear() - (now.getUTCMonth() < JULY ? 1 : 0);
const season = `${year % 100}${(year + 1) % 100}`;
const yearDir = path.join(
  import.meta.dirname,
  "../src/entities/dataset/data",
  String(year)
);

const downloads = [];

for (const code of Object.keys(LEAGUE_MAPPING)) {
  const url = `https://www.football-data.co.uk/mmz4281/${season}/${code}.csv`;
  const filePath = path.join(yearDir, `${code}.csv`);
  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });

  if (response.status === 404 && !fs.existsSync(filePath)) {
    console.log(`Skipped ${code}: season ${season} is not published yet`);
    continue;
  }
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);

  const content = Buffer.from(await response.arrayBuffer());
  const [header, firstRow] = content
    .toString("utf8")
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/);
  if (!header.startsWith("Div,Date,")) {
    throw new Error(`${url} did not return a results CSV`);
  }
  if (!firstRow?.startsWith(`${code},`)) {
    if (fs.existsSync(filePath)) throw new Error(`${url} has no matches`);
    console.log(`Skipped ${code}: no matches yet`);
    continue;
  }

  downloads.push({ filePath, content });
}

if (downloads.length > 0) fs.mkdirSync(yearDir, { recursive: true });
for (const { filePath, content } of downloads) {
  fs.writeFileSync(filePath, content);
}
console.log(`Downloaded ${downloads.length} CSV files for ${season}.`);
