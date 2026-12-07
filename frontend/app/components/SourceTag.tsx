import type { Fact } from "../types";

// Every price and opening time links to the dated record it came from.
export default function SourceTag({ fact }: { fact?: Fact }) {
  if (!fact) return <span className="fact na">no source</span>;
  const label = `${fact.source} · ${fact.retrieved_on}`;
  return fact.url ? (
    <a className="fact src" href={fact.url} target="_blank" rel="noreferrer" title={label}>↗ {label}</a>
  ) : (
    <span className="fact src" title={label}>{label}</span>
  );
}
