export type Fact = {
  kind: "price" | "hours";
  amount?: number | null;
  currency?: string;
  status?: string;
  open?: string;
  close?: string;
  source: string;
  retrieved_on: string;
};
export type Block = {
  id: string; slot: string; start: string; end: string; place: string; area: string;
  cost_fact: string | null; hours_fact: string | null; fixed: boolean;
};
export type Day = { day: number; date: string; blocks: Block[] };
export type Plan = {
  trip_id: string; currency: string;
  transport: { mode: string; cost_fact: string };
  lodging: { nights: number; nightly_fact: string };
  days: Day[];
  facts: Record<string, Fact>;
};
export type Issue = { code: string; level: "error" | "warning"; where: string | number | null; detail?: string };
export type BudgetLine = { label: string; fact: string; amount: number | null; status: string; unit?: string | null };
export type Budget = {
  currency: string; lines: BudgetLine[]; all_lines: BudgetLine[]; total: number; incomplete: boolean;
  unpriced: string[]; budget: number; remaining: number; scope: string;
};
export type TransportOption = {
  mode: string; door_to_door_hours: number; tradeoff: string;
  price: { amount: number | null; currency: string; status: string; source: string; retrieved_on: string };
};
export type Decision = {
  gate_id: string; status: string; by: string; at: string; sha256: string; seen_sha256: string;
  day: number; request: string; detail?: string;
};
export type PlanView = {
  plan_id: string; version: number; plan: Plan; budget: Budget; issues: Issue[];
  transport_options: TransportOption[]; history: Decision[]; mode: string;
  trip: { origin: string; destination: string; start_date: string; end_date: string; travelers: number };
};
export type DayDiff = {
  added: string[]; removed: string[]; modified: string[];
  detail: Record<string, { before: Block | null; after: Block | null }>;
};
export type Proposal = {
  status: string; engine: string; steps: number;
  trace: { step: number; status: string; action: { action: string; tool?: string } }[];
  gate_id: string; sha256: string;
  diff: { changed_days: number[]; days: Record<string, DayDiff>; shared: string[] };
  proposed_plan: Plan; checks: Issue[]; budget_before: Budget; budget_after: Budget;
  message?: string;
};
