import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import { createInterface } from "node:readline";
import { after, before, test } from "node:test";

const require = createRequire(import.meta.url);
let server;
let origin;

before(async () => {
  server = spawn(
    process.execPath,
    [require.resolve("next/dist/bin/next"), "start", "--hostname", "127.0.0.1", "--port", "0"],
    {
      cwd: new URL("../", import.meta.url),
      env: { ...process.env, NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1" },
      stdio: ["ignore", "pipe", "inherit"],
    },
  );
  const lines = createInterface({ input: server.stdout });
  for await (const line of lines) {
    const address = line.match(/Local:\s+(http:\/\/127\.0\.0\.1:\d+)/);
    if (address) {
      origin = address[1];
      return;
    }
  }
  throw new Error("Next.js exited before announcing its local URL. Build the site first.");
}, { timeout: 20000 });

after(async () => {
  if (server && server.exitCode === null && server.signalCode === null) {
    const exited = once(server, "exit");
    server.kill();
    await exited;
  }
});

function request(path, options) {
  return fetch(new URL(path, origin), {
    redirect: "manual",
    signal: AbortSignal.timeout(10000),
    ...options,
  });
}

test("the public homepage loads without the old waitlist or member links", async () => {
  const response = await request("/");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<h1\b[^>]*aria-label="chambana\."/i);
  assert.match(html, /<button\b[^>]*aria-expanded="false"[^>]*aria-controls="opening"/i);
  assert.doesNotMatch(html, /data:audio\/|download="recording\.wav"/i);
  assert.doesNotMatch(html, /<form\b|member sign in|join the waitlist|iOS preview/i);
  assert.doesNotMatch(html, /href="\/(?:app|design-preview)[/"?#]/i);
});

test("only the solved word releases the recording", async t => {
  const { checkWord } = await import("../src/app/check-word.ts");
  const previous = process.env.CHAMBANA_OPENING_WORD;
  t.after(() => {
    if (previous === undefined) delete process.env.CHAMBANA_OPENING_WORD;
    else process.env.CHAMBANA_OPENING_WORD = previous;
  });
  delete process.env.CHAMBANA_OPENING_WORD;
  assert.deepEqual(await checkWord("sample"), { status: "wrong" });
  const published = await checkWord("playback");
  assert.equal(published.status, "solved");
  assert.deepEqual(Object.keys(published).sort(), ["audio", "status"]);
  assert.match(published.audio, /^data:audio\/wav;base64,/);
  const wav = Buffer.from(published.audio.split(",")[1], "base64");
  assert.equal(wav.toString("ascii", 0, 4), "RIFF");
  assert.equal(wav.toString("ascii", 8, 12), "WAVE");
  process.env.CHAMBANA_OPENING_WORD = "";
  assert.deepEqual(await checkWord("sample"), { status: "unavailable" });
  process.env.CHAMBANA_OPENING_WORD = "sample";
  assert.deepEqual(await checkWord("another word"), { status: "wrong" });
  const result = await checkWord("  SAM-ple ");
  assert.deepEqual(result, published);
});

test("old pages and callbacks redirect to the clean homepage", async () => {
  const pages = [
    "/app", "/design-preview", "/mission-admin", "/mission-admin/submissions",
    "/account/callback", "/auth/callback", "/login", "/join/invite", "/missions/old-id",
    "/groups/old-id", "/profile/old-id", "/people", "/leaderboard", "/admin",
    "/about", "/guidelines",
  ];
  for (const path of pages) {
    const response = await request(path + "?view=desktop&screen=groups&code=obsolete&next=%2Fadmin");
    assert.equal(response.status, 303, path);
    assert.equal(new URL(response.headers.get("location"), origin).href, origin + "/", path);
    assert.equal(response.headers.get("set-cookie"), null, path);
  }
});

test("a HEAD request to an old bookmark also returns a clean redirect", async () => {
  const response = await request("/groups/old-id?code=obsolete", { method: "HEAD" });
  assert.equal(response.status, 303);
  assert.equal(new URL(response.headers.get("location"), origin).href, origin + "/");
  assert.equal(await response.text(), "");
});

test("retired APIs, old assets, archives, and unknown paths return 404", async () => {
  for (const path of [
    "/api/health", "/api/cron/verify", "/api/avatars/old-id",
    "/api/member/submissions", "/api/member/submissions/old-id/complete",
    "/api/member/submissions/old-id/proof", "/api/member/submissions/old-id/cancel",
    "/design-assets/lounge.jpg", "/archives/pre-homepage-2026-12-03/site/README.md",
    "/unknown-page",
  ]) {
    const response = await request(path);
    assert.equal(response.status, 404, path);
  }
});

test("an outdated form cannot submit to a retired page", async () => {
  const response = await request("/app", { method: "POST", body: "old-form" });
  assert.equal(response.status, 410);
  assert.equal(response.headers.get("location"), null);
  assert.equal(response.headers.get("set-cookie"), null);
});
