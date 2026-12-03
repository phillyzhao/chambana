"use server";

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

function normalizeWord(value: unknown): string | null {
  if (typeof value !== "string" || value.length > 80) return null;
  const word = value.replace(/[\s\u2010\u2011-]+/g, "").toLowerCase();
  return /^[a-z]+$/.test(word) ? word : null;
}

export async function checkWord(guess: string): Promise<WordResult> {
  const answer = normalizeWord(process.env.CHAMBANA_OPENING_WORD);
  if (!answer) return { status: "unavailable" };
  if (normalizeWord(guess) !== answer) return { status: "wrong" };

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
