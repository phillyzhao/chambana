import assert from "node:assert/strict";
import { test } from "node:test";
import { checkCostume } from "../src/app/check-costume.ts";

test("players can name the costume in ordinary language", async () => {
  for (const guess of [
    "penis", " A DICK?! ", "an inflatable penis", "a giant inflatable penis costume",
    "He was dressed up as a blow-up phallus.", "a wiener suit",
  ]) {
    assert.equal(await checkCostume(guess), true, guess);
  }
});

test("unrelated, ambiguous, and invalid guesses can be retried", async () => {
  for (const guess of [
    "dinosaur", "costume", "dickens", "not a penis", "a penis or a shark", "penis123",
    "!", "", null, 42, {}, " ".repeat(120) + "penis",
  ]) {
    assert.equal(await checkCostume(guess), false, String(guess));
  }
});
