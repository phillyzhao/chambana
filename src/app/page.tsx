"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { checkWord } from "./check-word";
import { checkCostume } from "./check-costume";

type Recording = Extract<Awaited<ReturnType<typeof checkWord>>, { status: "solved" }>;

function RecordingClue({ record, visible }: { record: Recording; visible: boolean }) {
  const [guess, setGuess] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [solved, setSolved] = useState(false);
  const recording = useRef<HTMLElement>(null);
  const player = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (visible) recording.current?.focus({ preventScroll: true });
    else player.current?.pause();
  }, [visible]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!guess.trim() || busy) return;
    setBusy(true);
    setNotice("");
    try {
      const correct = await checkCostume(guess);
      setSolved(correct);
      setNotice(correct ? "Correct." : "try again");
    } catch {
      setNotice("Couldn’t check your answer. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section ref={recording} tabIndex={-1} className="puzzle recording" aria-label="Recording">
      <div className="recording-controls">
        <audio ref={player} controls preload="metadata" aria-label="Play the clue" src={record.audio} />
        <a className="recording-download" href={record.audio} download="recording.wav" aria-label="Save recording">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
          </svg>
        </a>
      </div>
      {!solved && (
        <form onSubmit={submit}>
          <label className="sr-only" htmlFor="recording-answer">Your guess</label>
          <div className="answer-line">
            <input id="recording-answer" name="guess" value={guess} onChange={event => {
              setGuess(event.target.value);
              setNotice("");
            }} readOnly={busy} maxLength={80} autoComplete="off" enterKeyHint="go" placeholder="Your guess" />
            <button className="send" type="submit" disabled={busy || !guess.trim()} aria-label="Check your guess">→</button>
          </div>
        </form>
      )}
      <p className="feedback" role="status">{notice}</p>
    </section>
  );
}

export default function Home() {
  const [open, setOpen] = useState(false);
  const [guess, setGuess] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [record, setRecord] = useState<Recording | null>(null);
  const wordmark = useRef<HTMLButtonElement>(null);

  function goHome() {
    setOpen(false);
    wordmark.current?.focus({ preventScroll: true });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !guess.trim()) return;
    setBusy(true);
    setNotice("");
    try {
      const result = await checkWord(guess);
      if (result.status === "solved") setRecord(result);
      else if (result.status === "wrong") setNotice("try again");
      else setNotice("The recording is unavailable. Try again in a moment.");
    } catch {
      setNotice("The recording is unavailable. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="home" data-open={open}>
      <div className="folio">
        <h1 aria-label="chambana.">
          <button ref={wordmark} type="button" className="wordmark" aria-label={open ? "Close the wordmark" : "Inspect the Chambana wordmark"} aria-expanded={open} aria-controls="opening" onClick={() => setOpen(previous => !previous)}>
            <span className="word" aria-hidden="true"><span className="half">cham</span><span className="half">bana.</span></span>
            {!open && <span className="tease" aria-hidden="true">Look closer</span>}
          </button>
        </h1>
        {open && <button type="button" className="text-action home-back" onClick={goHome}>Back</button>}
        <div className="opening" id="opening" hidden={!open}>
          {open && !record && (
            <section className="puzzle" aria-label="Word puzzle">
              <span className="sr-only">The name splits into cham and bana.</span>
              <h2 className="pair"><span>Playbill</span><span className="divider" aria-hidden="true">/</span><span>Paperback</span></h2>
              <form onSubmit={submit}>
                <label className="sr-only" htmlFor="answer">What word do they make?</label>
                <div className="answer-line">
                  <input id="answer" name="answer" value={guess} onChange={event => { setGuess(event.target.value); setNotice(""); }} disabled={busy} maxLength={64} autoCapitalize="none" autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="go" placeholder="What word do they make?" />
                  <button className="send" type="submit" disabled={busy || !guess.trim()} aria-label="Check your word">{busy ? "…" : "→"}</button>
                </div>
                <p className="feedback" role="status">{notice}</p>
              </form>
            </section>
          )}
          {record && <RecordingClue record={record} visible={open} />}
        </div>
      </div>
      <p className="place">Champaign–Urbana</p>
    </main>
  );
}
