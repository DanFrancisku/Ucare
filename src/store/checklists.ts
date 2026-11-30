import type { Checklist } from '../types';

const same = (a: Checklist, b: Checklist) => a.kind === b.kind && a.client === b.client && a.date === b.date && a.slot === b.slot;

/** One sheet per kind/flat/date/shift: a new save replaces the old one. */
export const upsertChecklist = (all: Checklist[], c: Checklist) => [...all.filter((x) => !same(x, c)), c];
