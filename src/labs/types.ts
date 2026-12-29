import type { Param, Vals } from '../lib/ui'; import type { Chart } from '../lib/plot'; import type { Rng } from '../engine/rng';
export interface View { charts: Chart[]; stats: [string, string, string?][]; say: string; table?: { head: string[]; rows: (string | number)[][] }; }
/** kind 'sim' runs step by step until total; kind 'calc' recomputes whenever a control moves. */
export interface Exp<S = any> { id: string; title: string; area: string; question: string; tex: string; explain: string; caution: string; params: Param[]; kind: 'sim' | 'calc'; seeded?: boolean; total?: (p: Vals) => number; first?: number; init(p: Vals, r: Rng): S; step?(s: S, p: Vals, r: Rng): void; view(s: S, p: Vals): View; }
export const P = (key: string, label: string, min: number, max: number, step: number, def: number): Param => ({ key, label, min, max, step, def });
export const O = (key: string, label: string, options: [string, string][], def = options[0][0]): Param => ({ key, label, options, def });
