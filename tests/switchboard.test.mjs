import assert from "node:assert/strict";
import { test } from "node:test";
import { callExtension } from "../src/app/call-extension.ts";
import { switchboardCalls } from "../src/app/switchboard-log.ts";

test("the switchboard lists five calls in time order with only the public clues", () => {
  assert.deepEqual(switchboardCalls, [
    { time: "19:09", extension: "318", note: "Second run. Posters stacked." },
    { time: "19:16", extension: "246", note: "Second run. Posters on press." },
    { time: "19:19", extension: "571", note: "First run. Posters stacked." },
    { time: "19:23", extension: "384", note: "Second run. Posters stacked." },
    { time: "19:31", extension: "623", note: "Second run. Posters stacked." },
  ]);
});

test("only the matching call connects, including guesses with surrounding whitespace", async () => {
  for (const { extension } of switchboardCalls) {
    assert.equal(await callExtension(extension), extension === "384" ? "connected" : "wrong");
  }
  assert.equal(await callExtension("  384\n"), "connected");
  assert.equal(await callExtension("000"), "wrong");
});

test("the switchboard rejects input that does not represent exactly three digits", async () => {
  for (const input of ["", "38", "3840", "3 84", "３８４", "ext 384", 384, null, {}]) {
    assert.equal(await callExtension(input), "invalid");
  }
});
