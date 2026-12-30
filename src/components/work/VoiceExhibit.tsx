"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { setParam } from "@/lib/journey";

const exchanges = [
  { sense: "Listen", you: "Explain how a wave moves.", reply: "The water mostly stays where it is. What travels is energy, passed from one point to the next." },
  { sense: "Remember", you: "And if two of them meet?", reply: "You were asking about waves. Where two meet, their heights add together, then each one carries on." },
  { sense: "Show", you: "Show me.", reply: "Here they are: two waves in blue, and the one you would see in white." },
];

const wave = (phase: number, scale: number) =>
  Array.from({ length: 81 }, (_, i) => `${i ? "L" : "M"}${i * 5} ${(50 - Math.sin(i * 0.2 * scale + phase) * 16).toFixed(1)}`).join("");
const sum = Array.from({ length: 81 }, (_, i) =>
  `${i ? "L" : "M"}${i * 5} ${(50 - (Math.sin(i * 0.2) + Math.sin(i * 0.3 + 1)) * 16).toFixed(1)}`).join("");

/** The reply arrives word by word, and the rings of light speak it. */
function Reply({ text }: { text: string }) {
  const words = text.split(" ");
  const [shown, setShown] = useState(0);

  useEffect(() => {
    const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setInterval(() => {
      setShown((n) => (instant ? words.length : Math.min(n + 1, words.length)));
    }, 95);
    return () => window.clearInterval(timer);
  }, [words.length]);

  useEffect(() => {
    setParam("visionary-voice", shown < words.length ? 0.45 + ((shown * 37) % 10) / 20 : 0.12);
  }, [shown, words.length]);

  return (
    <p className="lead min-h-[7.5rem]">
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((word, i) => (
          <span key={i} className={`transition-opacity duration-500 ${i < shown ? "opacity-100" : "opacity-0"}`}>
            {word}{" "}
          </span>
        ))}
      </span>
    </p>
  );
}

/** Lets the visitor's own voice move the rings. Audio never leaves the page. */
function useVoice() {
  const [state, setState] = useState<"off" | "on" | "blocked">("off");
  const stop = useRef<() => void>(undefined);

  useEffect(() => () => stop.current?.(), []);

  const toggle = async () => {
    if (state === "on") {
      stop.current?.();
      setState("off");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const context = new AudioContext();
      const analyser = context.createAnalyser();
      analyser.fftSize = 512;
      context.createMediaStreamSource(stream).connect(analyser);
      const samples = new Float32Array(analyser.fftSize);
      let frame = 0;
      const listen = () => {
        analyser.getFloatTimeDomainData(samples);
        const loudness = Math.sqrt(samples.reduce((total, s) => total + s * s, 0) / samples.length);
        setParam("visionary-voice", Math.min(1, 0.06 + loudness * 9));
        frame = requestAnimationFrame(listen);
      };
      listen();
      stop.current = () => {
        cancelAnimationFrame(frame);
        stream.getTracks().forEach((track) => track.stop());
        void context.close();
        setParam("visionary-voice", 0.12);
        stop.current = undefined;
      };
      setState("on");
    } catch {
      setState("blocked");
    }
  };

  return { state, toggle };
}

export function VoiceExhibit() {
  const [turn, setTurn] = useState(0);
  const { state, toggle } = useVoice();
  const { you, reply } = exchanges[turn];
  const Icon = state === "on" ? MicOff : Mic;

  useEffect(() => setParam("visionary-voice", 0.12), []);

  return (
    <div className="max-w-[34rem]">
      <div role="group" aria-label="Ways to interact" className="flex gap-7">
        {exchanges.map(({ sense }, i) => (
          <button key={sense} type="button" aria-pressed={turn === i} onClick={() => setTurn(i)} className="tab">
            {sense}
          </button>
        ))}
      </div>
      <div className="mt-8 min-h-[13rem]" aria-live="polite">
        <p className="body">&ldquo;{you}&rdquo;</p>
        <div className="mt-4">
          <Reply key={turn} text={reply} />
        </div>
        {turn === 2 && (
          <svg viewBox="0 0 400 100" className="mt-2 w-full max-w-md" role="img" aria-label="Two blue waves and the white wave they make together">
            <path d={wave(0, 1)} fill="none" stroke="#6db4ff" strokeOpacity="0.55" />
            <path d={wave(1, 1.5)} fill="none" stroke="#6db4ff" strokeOpacity="0.55" />
            <path d={sum} pathLength={1} fill="none" stroke="white" strokeWidth="1.75" className="draw" />
          </svg>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" onClick={toggle} className="button">
          <Icon aria-hidden className="size-4" strokeWidth={1.5} />
          {state === "on" ? "Stop listening" : "Use your voice"}
        </button>
        <p role="status" className="max-w-[18rem] text-sm leading-relaxed text-mist">
          {state === "blocked"
            ? "The microphone isn't available. You can allow it in your browser's site settings."
            : state === "on"
              ? "Speak, and the rings answer."
              : "Moves the rings only. Nothing is recorded or sent."}
        </p>
      </div>
      <p className="mt-6 text-xs text-mist">Scripted conversation, written to illustrate the idea.</p>
    </div>
  );
}
