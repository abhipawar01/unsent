// quick sanity check for the content filter: node scripts/moderation-check.ts
import { checkText, checkTo } from "../src/lib/moderation.ts";

const allowed = [
  "i was at home. then i left and never came back.",
  "i went to the shop. me too, i guess.",
  "it's been 3 years since 2019 2020 changed everything.",
  "you were right about everything. i'm sorry.",
  "meet me at 5. or don't. i'll understand.",
  "i still have your sweater. it smells like rain.",
  "e.g. the way you laughed at nothing.",
];
const blocked = [
  "example.com", "visit example dot com", "mail me: a@b.co", "name (at) gmail (dot) com",
  "@handle", "insta: someone_99", "555 123 4567", "+1 (555) 123-4567", "http://x.y", "bit.ly/abc",
];
let bad = 0;
for (const t of allowed) if (!checkText(t, 240).ok) { bad++; console.log("FALSE POSITIVE:", t); }
for (const t of blocked) if (checkText(t, 240).ok) { bad++; console.log("MISSED:", t); }
for (const t of ["mom", "my ex", "My Ex", "my best friend", "dad", "Sarah", "my old friend sam", "grandma"])
  if (!checkTo(t).ok) { bad++; console.log("TO FALSE POSITIVE:", t); }
for (const t of ["John Smith", "sarah connor", "jane doe smith", "a@b"])
  if (checkTo(t).ok) { bad++; console.log("TO MISSED:", t); }
console.log(bad ? `${bad} problems` : "moderation ok");
process.exit(bad ? 1 : 0);
