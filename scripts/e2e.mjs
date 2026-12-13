// end-to-end check of the api flow against a running deployment.
// usage: node scripts/e2e.mjs <base-url> --test-db-only [--rate-limit]
// protected previews: run with VERCEL_OIDC_TOKEN in env (e.g. node --env-file=.env.local ...).
import { randomUUID } from "node:crypto";

const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const testRateLimit = process.argv.includes("--rate-limit");

// this script claims and REPORTS (hides) whatever is in the queue so its counts are predictable.
// never point it at a database real people are writing to.
if (!process.argv.includes("--test-db-only")) {
  console.error("refusing to run: this hides every open message in the queue.");
  console.error("only run it against a throwaway database, with --test-db-only.");
  process.exit(2);
}
const protect = process.env.VERCEL_OIDC_TOKEN && !base.includes("localhost")
  ? { "x-vercel-trusted-oidc-idp-token": process.env.VERCEL_OIDC_TOKEN }
  : {};
const tag = `e2e-${Date.now().toString(36)}`;
let failures = 0;

function check(name, ok, detail = "") {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures++;
}

async function call(device, path, body, method) {
  const headers = { "content-type": "application/json", "x-unsent-device": device, ...protect };
  const res = await fetch(base + path, {
    method: method ?? (body ? "POST" : "GET"),
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
}

const writer = randomUUID();
const reader = randomUUID();

// drain anything already in the queue so our claims are predictable
const drainer = randomUUID();
for (let i = 0; i < 50; i++) {
  const r = await call(drainer, "/api/claim", null, "POST");
  if (!r.data.message) break;
  await call(drainer, "/api/report", { type: "message", id: r.data.message.id, reason: "e2e drain" });
}

// 1. blocked content
const blocked = [
  ["link", "go to https://example.com now"],
  ["bare domain", "find me on example.com"],
  ["www", "www.example.org"],
  ["email", "write me at someone@example.com"],
  ["handle", "dm me @someone_here"],
  ["phone", "call me 555-123-4567"],
  ["phone intl", "+44 20 7946 0958"],
];
for (const [name, body] of blocked) {
  const r = await call(writer, "/api/messages", { body });
  check(`blocks ${name}`, r.status === 400, r.data.error);
}
const longR = await call(writer, "/api/messages", { body: "x".repeat(241) });
check("blocks > 240 chars", longR.status === 400, longR.data.error);
const nameR = await call(writer, "/api/messages", { body: "hello", to: "John Smith" });
check("blocks full name in to:", nameR.status === 400, nameR.data.error);
const noDevice = await call("bad", "/api/claim", null, "POST");
check("requires device token", noDevice.status === 401);

// 2. write two messages
const m1 = await call(writer, "/api/messages", { body: `i'm sorry i never called back. (${tag} 1)`, to: "My Ex" });
check("write message 1", m1.status === 200 && m1.data.to === "my ex", JSON.stringify(m1.data));
const m2 = await call(writer, "/api/messages", { body: `thank you for 2019. (${tag} 2)`, to: "mom" });
check("write message 2", m2.status === 200, JSON.stringify(m2.data));

// 3. the writer never gets their own message
const self = await call(writer, "/api/claim", null, "POST");
check("writer can't read own message", self.data.message === null, JSON.stringify(self.data));

// 4. atomic claim: many strangers at once, each message goes to exactly one of them
const strangers = Array.from({ length: 8 }, () => randomUUID());
const claims = await Promise.all(strangers.map((d) => call(d, "/api/claim", null, "POST")));
const got = claims.map((c) => c.data.message?.id).filter(Boolean);
check("concurrent claims all succeed", claims.every((c) => c.status === 200), claims.map((c) => c.status).join(","));
check("exactly 2 of 8 strangers get a message", got.length === 2, `${got.length} got one`);
check("no message handed out twice", new Set(got).size === got.length);
const empty = await call(reader, "/api/claim", null, "POST");
check("queue then empty", empty.data.message === null);

// 5. a holder sees the same message again on refresh
const holderIdx = claims.findIndex((c) => c.data.message?.id === m1.data.id);
const holder = strangers[holderIdx];
const again = await call(holder, "/api/claim", null, "POST");
check("refresh returns the same held message", again.data.message?.id === m1.data.id);
check("country is the only writer info", again.data.message && Object.keys(again.data.message).sort().join() === "body,country,createdAt,id,to");

// 6. reply rules
const rLong = await call(holder, "/api/reply", { messageId: m1.data.id, body: "y".repeat(141) });
check("blocks reply > 140", rLong.status === 400);
const rLink = await call(holder, "/api/reply", { messageId: m1.data.id, body: "see bit.ly/abc" });
check("blocks link in reply", rLink.status === 400, rLink.data.error);
const rOther = await call(reader, "/api/reply", { messageId: m1.data.id, body: "hi" });
check("only the reader can reply", rOther.status === 409);
const r1 = await call(holder, "/api/reply", { messageId: m1.data.id, body: "you were brave to write this. i hope you're gentle with yourself." });
check("reader replies", r1.status === 200, JSON.stringify(r1.data));
const r1b = await call(holder, "/api/reply", { messageId: m1.data.id, body: "again" });
check("only one reply per message", r1b.status === 409);

// 7. writer sees the reply
const mine = await call(writer, "/api/mine");
const mm1 = mine.data.messages?.find((m) => m.id === m1.data.id);
const mm2 = mine.data.messages?.find((m) => m.id === m2.data.id);
check("writer sees kind reply", mm1?.status === "replied" && mm1?.reply?.body?.startsWith("you were brave"), JSON.stringify(mm1));
check("writer sees 'read' status", mm2?.status === "claimed", mm2?.status);
const otherMine = await call(reader, "/api/mine");
check("others can't see writer's messages", otherMine.data.messages?.length === 0);

// 8. share page + og image
const share = await fetch(`${base}/s/${r1.data.id}`, { headers: protect });
const shareHtml = await share.text();
check("share page renders reply", share.status === 200 && shareHtml.includes("you were brave"));
check("share page hides the message itself", !shareHtml.includes("never called back"));
const og = await fetch(`${base}/s/${r1.data.id}/opengraph-image`, { headers: protect });
check("share og image is a png", og.status === 200 && og.headers.get("content-type") === "image/png", og.status);

// 9. reports hide things
const rep = await call(writer, "/api/report", { type: "reply", id: r1.data.id, reason: "e2e" });
check("report reply", rep.status === 200);
const mineAfter = await call(writer, "/api/mine");
check("reported reply hidden", mineAfter.data.messages?.find((m) => m.id === m1.data.id)?.reply === null);
const shareAfter = await fetch(`${base}/s/${r1.data.id}`, { headers: protect });
check("reported reply's share page 404s", shareAfter.status === 404);
const m2holder = strangers[claims.findIndex((c) => c.data.message?.id === m2.data.id)];
const repMsg = await call(m2holder, "/api/report", { type: "message", id: m2.data.id });
check("report message", repMsg.status === 200);
const m2Reply = await call(m2holder, "/api/reply", { messageId: m2.data.id, body: "hi" });
check("can't reply to a reported message", m2Reply.status === 409);

// 10. rate limit (burns this ip's hourly write quota)
if (testRateLimit) {
  let limited = false;
  for (let i = 0; i < 8 && !limited; i++) {
    const r = await call(randomUUID(), "/api/messages", { body: `rate limit probe ${tag} ${i}` });
    if (r.status === 429) limited = true;
    else if (r.data.id) await call(writer, "/api/report", { type: "message", id: r.data.id, reason: "e2e cleanup" });
  }
  check("per-ip write rate limit kicks in", limited);
}

console.log(failures ? `\n${failures} failed` : "\nall good");
process.exit(failures ? 1 : 0);
