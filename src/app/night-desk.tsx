import { useState, type FormEvent } from "react";
import { callExtension } from "./call-extension";
import { switchboardCalls } from "./switchboard-log";

type NightDeskProps = {
  slips: readonly { time: string; desk: string }[];
  audio: string;
  transcript: string;
  onConnect: () => void;
};

export function NightDesk({ slips, audio, transcript, onConnect }: NightDeskProps) {
  const [extension, setExtension] = useState("");
  const [notice, setNotice] = useState("");
  const [dialing, setDialing] = useState(false);

  async function dial(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (dialing) return;
    setDialing(true);
    setNotice("");
    try {
      const result = await callExtension(extension);
      if (result === "connected") onConnect();
      else if (result === "invalid") setNotice("Dial a three-digit extension.");
      else setNotice("“We didn’t call in that change.” The line clicks off.");
    } catch {
      setNotice("The switchboard couldn’t connect. Try dialing again.");
    } finally {
      setDialing(false);
    }
  }

  return (
    <article className="evidence switchboard">
      <p className="imprint">Delivery ledger · 19:40</p>
      <h2 tabIndex={-1}>Night desk</h2>
      <p className="ledger-entry">Second run received. One bundle of posters, signed for by the night editor.</p>
      <blockquote className="operator-note">
        “The first slip had already gone out when they called. I sent the replacement after we hung up.”
        <cite>— Dispatch clerk</cite>
      </blockquote>
      <table className="call-log">
        <caption>Switchboard · Incoming calls</caption>
        <thead><tr><th scope="col">Time</th><th scope="col">Floor report</th><th scope="col">Ext.</th></tr></thead>
        <tbody>
          {switchboardCalls.map(call => (
            <tr key={call.extension}>
              <td>{call.time}</td><td>{call.note}</td><td>{call.extension}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <details className="case-file" onToggle={event => {
        if (!event.currentTarget.open) event.currentTarget.querySelector("audio")?.pause();
      }}>
        <summary>Reopen job jacket 041</summary>
        <dl className="file-slips">
          {slips.map(slip => (
            <div key={slip.time}><dt>Dispatch · {slip.time}</dt><dd>{slip.desk}</dd></div>
          ))}
        </dl>
        <audio className="tape" controls preload="none" aria-label="End of shift recording" src={audio} />
        <details className="transcript">
          <summary>Read the transcript</summary>
          <p>{transcript}</p>
        </details>
      </details>
      <form className="dial-form" onSubmit={dial}>
        <label htmlFor="extension">Which extension called in the change?</label>
        <div className="dial-line">
          <input id="extension" name="extension" type="text" inputMode="numeric" enterKeyHint="go" autoComplete="off" maxLength={3} value={extension} onChange={event => {
            setExtension(event.target.value);
            setNotice("");
          }} readOnly={dialing} />
          <button type="submit" disabled={dialing || !extension.trim()}>{dialing ? "Dialing…" : "Dial"}</button>
        </div>
        <p className="evidence-notice" role="status">{notice}</p>
      </form>
    </article>
  );
}
