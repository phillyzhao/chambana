"use server";

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

type WordResult =
  | { status: "wrong" }
  | { status: "unavailable" }
  | {
      status: "solved";
      audio: string;
      transcript: string;
      original: string;
      correction: string;
    };

const publishedWordDigest = "963a76dc3ea273393f719cead9f33aa64f584f6a75f3dea2820228fa0a8f7198";

function wordDigest(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 80) return null;
  const word = value.replace(/[\s\u2010\u2011-]+/g, "").toLowerCase();
  return /^[a-z]+$/.test(word) ? createHash("sha256").update(word).digest("hex") : null;
}

export async function checkWord(guess: string): Promise<WordResult> {
  const override = process.env.CHAMBANA_OPENING_WORD;
  const answer = override === undefined ? publishedWordDigest : wordDigest(override);
  if (!answer) return { status: "unavailable" };
  if (wordDigest(guess) !== answer) return { status: "wrong" };

  try {
    const audio = await readFile(
      join(process.cwd(), "assets", "print-room", "shift-note.m4a"),
    );
    if (!audio.length) return { status: "unavailable" };
    return {
      status: "solved",
      audio: `data:audio/mp4;base64,${audio.toString("base64")}`,
      transcript:
        "Print room, end of shift. The posters were already stacked when the delivery instructions changed. I kept both routing slips in the job jacket. Check where the second run was meant to go.",
      original: "Front desk",
      correction: "Night desk",
    };
  } catch {
    return { status: "unavailable" };
  }
}
