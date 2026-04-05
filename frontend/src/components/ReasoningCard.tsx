interface Props {
  reasoning: string;
}

export function ReasoningCard({ reasoning }: Props) {
  return (
    <div className="bg-panel-card border border-panel-border rounded-xl p-5">
      <h2 className="text-panel-muted text-sm font-semibold uppercase tracking-widest mb-3">
        AI Reasoning
      </h2>
      <p className="text-panel-text text-sm leading-relaxed whitespace-pre-wrap">{reasoning}</p>
    </div>
  );
}
