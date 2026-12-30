"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { about, experience, projects, services } from "@/lib/content";
import { setFocus } from "@/lib/journey";

type Passage = { source: string; href: string; text: string; words: Set<string> };

const COMMON = new Set("a an and are as at by can did do does for from have has how i in into is it my of on or that the their this to use used using was what where which who with you your hamza work worked".split(" "));

const stem = (word: string) => word.replace(/(ations?|ing|ers?|ed|es|s)$/, "");
const toWords = (text: string) =>
  text.toLowerCase().split(/[^a-z0-9.#]+/).map((word) => word.replace(/^\.+|\.+$/g, "")).filter((word) => word && !COMMON.has(word)).map(stem);

const passage = (source: string, href: string, text: string): Passage => ({
  source, href, text, words: new Set(toWords(`${source} ${text}`)),
});

const library: Passage[] = [
  ...about.principles.map(({ title, detail }) => passage("About", "#about", `${title}. ${detail}`)),
  ...Object.values(services).flatMap((s) => [
    passage(s.title, "#services", s.description),
    passage(s.title, "#services", `${s.capabilities.join(", ")}.`),
  ]),
  ...Object.values(projects).flatMap((p) => [
    passage(p.title, `/projects/${p.id}`, p.solution),
    ...p.detail.passages.map(({ text }) => passage(p.title, `/projects/${p.id}`, text)),
    passage(p.title, `/projects/${p.id}`, `Built with: ${p.built}. ${p.capabilities.join(", ")}.`),
  ]),
  ...experience.flatMap((c) => [
    ...c.story.map((text) => passage(c.place, "#experience", text)),
    ...(c.tools ? [passage(c.place, "#experience", `${c.role}. ${c.tools}.`)] : []),
  ]),
];

/** Ranks passages by shared words, counting rare words for more. */
function retrieve(question: string) {
  const words = toWords(question);
  const weight = (word: string) =>
    Math.log(1 + library.length / (1 + library.filter((p) => p.words.has(word)).length));
  return library
    .map((p) => ({ ...p, score: words.reduce((sum, word) => sum + (p.words.has(word) ? weight(word) : 0), 0) }))
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2);
}

const suggestions = ["Have you worked with NestJS?", "Can you read paper forms?", "Who approves the emails?"];

/** The retrieval half of RAG, working on this page's own text. */
export function RetrievalDemo() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<{ question: string; found: Omit<Passage, "words">[] }>();

  const ask = (text: string) => {
    if (!text.trim()) return;
    setQuestion(text);
    const found = retrieve(text);
    setAnswer({ question: text, found });
    // Each passage belongs to one cluster of the lattice; light the winner's.
    const winner = library.findIndex((p) => p.text === found[0]?.text);
    setFocus(winner < 0 ? -1 : winner % 8);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    ask(question);
  };

  return (
    <div className="max-w-[34rem]">
      <form onSubmit={submit} className="flex items-end gap-5">
        <label className="field flex-1">
          <span>Ask this website a question</span>
          <input value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={120} placeholder="Which project handles documents?" />
        </label>
        <button className="button">Ask</button>
      </form>
      <ul className="mt-4 flex flex-wrap gap-x-5 text-sm">
        {suggestions.map((text) => (
          <li key={text}>
            <button type="button" onClick={() => ask(text)} className="nav-link py-1.5 text-left text-mist hover:text-white">
              {text}
            </button>
          </li>
        ))}
      </ul>
      <div aria-live="polite" className="mt-7 min-h-52">
        {answer?.found.map((p) => (
          <blockquote key={p.text} className="answer">
            <p className="text-white">{p.text}</p>
            <Link href={p.href} className="mt-2 inline-block py-1 text-sm text-ice">
              Source: {p.source}
            </Link>
          </blockquote>
        ))}
        {answer?.found.length === 0 && (
          <p className="body">Nothing on this page answers that. Try a technology, a project or a company name.</p>
        )}
        {answer && (
          <p className="mt-5 text-xs leading-relaxed text-mist">
            This is retrieval, the first half of RAG. It runs in your browser on this page&apos;s text, with no AI model involved.
          </p>
        )}
      </div>
    </div>
  );
}
