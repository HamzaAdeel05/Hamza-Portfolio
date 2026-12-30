"use client";

import { useState, type FormEvent } from "react";
import { Trash2 } from "lucide-react";

type Entry = { id: number; name: string; area: string; rating: number };

const AREAS = ["North", "South", "East", "West"];

const cell = (value: string | number) => {
  const text = String(value);
  // A leading = + - or @ would run as a formula in Excel.
  return `"${(/^[=+\-@\t]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
};

function download(entries: Entry[]) {
  const rows = [["Respondent", "Area", "Rating"], ...entries.map((e) => [e.name, e.area, e.rating])];
  const blob = new Blob(["\ufeff", rows.map((row) => row.map(cell).join(",")).join("\r\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "survey-sample.csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Copy the paper form once; everything after that takes care of itself. */
export function MomentumExhibit() {
  const [entries, setEntries] = useState<Entry[]>([
    { id: 1, name: "Respondent A", area: "North", rating: 4 },
    { id: 2, name: "Respondent B", area: "East", rating: 2 },
    { id: 3, name: "Respondent C", area: "North", rating: 5 },
  ]);
  const [nextId, setNextId] = useState(4);

  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name")).trim();
    if (!name) return;
    setEntries([...entries, { id: nextId, name, area: String(data.get("area")), rating: Number(data.get("rating")) }]);
    setNextId(nextId + 1);
    form.reset();
  };
  const edit = (id: number, change: Partial<Entry>) =>
    setEntries(entries.map((entry) => (entry.id === id ? { ...entry, ...change } : entry)));

  const average = (list: Entry[]) => list.reduce((total, { rating }) => total + rating, 0) / list.length;

  return (
    <div className="max-w-[38rem]">
      <form onSubmit={add} className="paper paper-tilt" data-float="paper">
        <p className="text-lg font-medium">Survey form</p>
        <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-[1.5fr_1fr_1fr]">
          <label className="ink col-span-2 sm:col-span-1">
            Respondent
            <input name="name" required maxLength={24} autoComplete="off" placeholder="Name or code" />
          </label>
          <label className="ink">
            Area
            <select name="area">{AREAS.map((area) => <option key={area}>{area}</option>)}</select>
          </label>
          <label className="ink">
            Rating, 1 to 5
            <input name="rating" type="number" min={1} max={5} required defaultValue={3} />
          </label>
        </div>
        <button className="mt-5 cursor-pointer bg-[#0b1622] px-5 py-2.5 text-sm text-white transition-colors hover:bg-[#1d4a77]">
          Enter this record
        </button>
      </form>

      <table className="mt-10 w-full text-left text-[0.95rem]">
        <caption className="sr-only">Digital survey records</caption>
        <thead className="text-sm text-mist">
          <tr>
            <th scope="col" className="pb-2 font-normal">Respondent</th>
            <th scope="col" className="pb-2 font-normal">Area</th>
            <th scope="col" className="pb-2 font-normal">Rating</th>
            <th scope="col"><span className="sr-only">Remove</span></th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.id} className="answer border-t border-white/12">
              <td className="w-[45%]">
                <input value={entry.name} maxLength={24} aria-label="Respondent" onChange={(event) => edit(entry.id, { name: event.target.value })} className="cell" />
              </td>
              <td>
                <select value={entry.area} aria-label={`Area for ${entry.name}`} onChange={(event) => edit(entry.id, { area: event.target.value })} className="cell">
                  {AREAS.map((area) => <option key={area}>{area}</option>)}
                </select>
              </td>
              <td>
                <select value={entry.rating} aria-label={`Rating for ${entry.name}`} onChange={(event) => edit(entry.id, { rating: Number(event.target.value) })} className="cell">
                  {[1, 2, 3, 4, 5].map((rating) => <option key={rating}>{rating}</option>)}
                </select>
              </td>
              <td className="text-right">
                <button type="button" onClick={() => setEntries(entries.filter(({ id }) => id !== entry.id))} className="cursor-pointer p-2 text-mist transition-colors hover:text-white">
                  <Trash2 aria-hidden className="size-4" strokeWidth={1.5} />
                  <span className="sr-only">Remove {entry.name}</span>
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-8 grid items-end gap-8 sm:grid-cols-[1fr_auto]">
        <div aria-live="polite">
          <p className="text-white">
            {entries.length === 0
              ? "No records yet."
              : `${entries.length} ${entries.length === 1 ? "record" : "records"}, average rating ${average(entries).toFixed(1)}`}
          </p>
          <div className="mt-3 space-y-1.5">
            {AREAS.map((area) => {
              const list = entries.filter((entry) => entry.area === area);
              if (list.length === 0) return null;
              return (
                <div key={area} className="grid grid-cols-[3rem_1fr_2rem] items-center gap-3 text-sm text-mist">
                  {area}
                  <span className="h-1.5 bg-white/10">
                    <span className="block h-full origin-left bg-ice transition-transform duration-700 ease-out" style={{ transform: `scaleX(${average(list) / 5})` }} />
                  </span>
                  <span className="text-right text-white tabular-nums">{average(list).toFixed(1)}</span>
                </div>
              );
            })}
          </div>
        </div>
        <button type="button" className="button justify-self-start" disabled={entries.length === 0} onClick={() => download(entries)}>
          Download for Excel
        </button>
      </div>
      <p className="mt-5 text-xs leading-relaxed text-mist">
        Working illustration with sample data. It saves a CSV file that opens in Excel; the original software produces Excel reports.
      </p>
    </div>
  );
}
