"use server";

const answers = new Set(["penis", "dick", "cock", "phallus", "dong", "wiener", "weiner", "willy"]);

export async function checkCostume(guess: string): Promise<boolean> {
  if (typeof guess !== "string" || guess.length > 120) return false;

  const costume = guess.toLowerCase()
    .replace(/[\s\p{P}]+/gu, " ")
    .trim()
    .replace(/^(?:(?:he was )?dressed (?:up )?as|he was wearing|he was|it was) /, "")
    .replace(/^(?:a|an|the) /, "")
    .replace(/^(?:(?:giant|big|huge|inflatable|blow up) )+/, "")
    .replace(/ (?:costume|suit|outfit)$/, "");

  return answers.has(costume);
}
