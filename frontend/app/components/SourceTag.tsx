import type { Fact } from "../types";

export default function SourceTag({ fact }: { fact?: Fact }) {
  if (!fact) return <span className="tag bad">no source</span>;
  const label = `${fact.source} · ${fact.retrieved_on}`;
  return fact.url ? (
    <a className="tag" href={fact.url} target="_blank" rel="noreferrer" title={label}>{label}</a>
  ) : (
    <span className="tag" title={label}>{label}</span>
  );
}
