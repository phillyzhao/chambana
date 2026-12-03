"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { checkWord } from "./check-word";
import { FrontDesk } from "./front-desk";
import { NightDesk } from "./night-desk";

type Recording = Extract<Awaited<ReturnType<typeof checkWord>>, { status: "solved" }>;
type EvidenceView = "recording" | "jacket" | "front" | "night" | "connected";

function PrintRoom({ record, visible, onRestart }: { record: Recording; visible: boolean; onRestart: () => void }) {
  const [view, setView] = useState<EvidenceView>("recording");
  const scene = useRef<HTMLDivElement>(null);
  const slips = [
    { time: "19:12", desk: record.original },
    { time: "19:26", desk: record.correction },
  ] as const;

  useEffect(() => {
    if (!visible) {
      scene.current?.querySelector("audio")?.pause();
      return;
    }
    const heading = scene.current?.querySelector("h2");
    heading?.focus({ preventScroll: true });
    if (heading && heading.getBoundingClientRect().top < 0) {
      heading.scrollIntoView({ block: "start" });
    }
  }, [view, visible]);

  return (
    <div ref={scene}>
      {view === "recording" && (
        <article className="evidence">
          <p className="imprint">Print room · Tape 01</p>
          <h2 tabIndex={-1}>End of shift</h2>
          <audio className="tape" controls preload="metadata" aria-label="End of shift recording" src={record.audio} />
          <details className="transcript">
            <summary>Read the transcript</summary>
            <p>{record.transcript}</p>
          </details>
          <button className="paper-action" onClick={() => setView("jacket")}>Open the job jacket <span aria-hidden="true">↗</span></button>
        </article>
      )}
      {view === "jacket" && (
        <article className="evidence">
          <p className="imprint">Print room · Job jacket 041</p>
          <h2 tabIndex={-1}>Where did the posters go?</h2>
          <div className="slips">
            {slips.map((slip, index) => (
              <button key={slip.time} className="slip" onClick={() => setView(index === 0 ? "front" : "night")}>
                <span>Dispatch · {slip.time}</span>
                <strong>{slip.desk}</strong>
              </button>
            ))}
          </div>
          <button className="text-action" onClick={() => setView("recording")}>Open the recording</button>
        </article>
      )}
      {view === "front" && <FrontDesk onOpenSlips={() => setView("jacket")} />}
      {view === "night" && (
        <NightDesk slips={slips} audio={record.audio} transcript={record.transcript} onConnect={() => setView("connected")} />
      )}
      {view === "connected" && (
        <article className="evidence">
          <p className="imprint">Switchboard · Line connected</p>
          <h2 tabIndex={-1}>The night editor picks up.</h2>
          <p className="editor-quote">“We ran one extra for the print crew. Turn it over.”</p>
          <details className="poster">
            <summary>Turn over the poster</summary>
            <figure className="crew-pass">
              <figcaption>Job 041 · After hours</figcaption>
              <strong>After the last set</strong>
              <span>Admit one · Print crew</span>
            </figure>
          </details>
          <button className="text-action" onClick={onRestart}>Try the opening again</button>
        </article>
      )}
    </div>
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

  function restart() {
    setRecord(null);
    setGuess("");
    setNotice("");
    goHome();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !guess.trim()) return;
    setBusy(true);
    setNotice("");
    try {
      const result = await checkWord(guess);
      if (result.status === "solved") setRecord(result);
      else if (result.status === "wrong") setNotice("That word didn’t open it. Try another.");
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
          {record && <PrintRoom record={record} visible={open} onRestart={restart} />}
        </div>
      </div>
      <p className="place">Champaign–Urbana</p>
    </main>
  );
}
