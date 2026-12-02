import type { AppRepository } from "@/repositories";
import { repository } from "@/repositories";
import { validateSession } from "@/validation/session";
import { validatePreferences } from "@/validation/preferences";
export const storage: AppRepository = {
  load: () => repository().load(),
  async save(session) {
    validateSession(session);
    await repository().save(session);
  },
  remove: (id) => repository().remove(id),
  async preferences(patch) {
    validatePreferences(patch);
    await repository().preferences(patch);
  },
  async restore(data) {
    validatePreferences(data.preferences);
    await repository().restore(data);
  },
};
