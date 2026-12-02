import type { Session, Target } from "@/models";
import { localDate } from "./date";
export const newTarget = (): Target => ({
  id: crypto.randomUUID(),
  score: 0,
  shots: [],
  photo: null,
});
export const newSession = (): Session => ({
  id: crypto.randomUUID(),
  date: localDate(),
  distance: 25,
  notes: "",
  targets: [newTarget()],
});
export const total = (s: Session) => s.targets.reduce((n, t) => n + t.score, 0);
export const ordered = (sessions: Session[]) =>
  [...sessions].sort(
    (a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id),
  );
