import * as v from "valibot";
import { battleVariants } from "../misc/data-matchups";
import { versionGroups } from "../misc/data-version-groups";
import { createStorage } from "./useStorage";

function migrateLegacy<T>(
  oldKey: string,
  schema: v.GenericSchema<unknown, T>,
  defaultValue: T,
): T {
  const storage = globalThis.localStorage;
  if (!storage) {
    return defaultValue;
  }
  const raw = storage.getItem(oldKey);
  if (raw === null) {
    return defaultValue;
  }
  storage.removeItem(oldKey);
  try {
    const result = v.safeParse(schema, JSON.parse(raw));
    if (result.success) {
      return result.output;
    }
  } catch {
    const result = v.safeParse(schema, raw);
    if (result.success) {
      return result.output;
    }
  }
  return defaultValue;
}

function migratedFallback<T>(
  oldKey: string,
  schema: v.GenericSchema<unknown, T>,
  defaultValue: T,
) {
  return v.fallback(schema, () => migrateLegacy(oldKey, schema, defaultValue));
}

export const {
  get: getSettings,
  update: updateSettings,
  useStorage: useSettings,
} = createStorage({
  key: "settings",
  storage: "local",
  schema: v.object({
    theme: migratedFallback(
      "theme",
      v.picklist(["auto", "light", "dark", "night"]),
      "auto",
    ),
    typeCount: migratedFallback("type_count", v.picklist(["1", "2", "3"]), "2"),
    versionGroup: migratedFallback(
      "version_group",
      v.picklist(versionGroups),
      "",
    ),
    language: migratedFallback("language", v.string(), ""),
    battleVariant: migratedFallback(
      "battle_mode",
      v.picklist(battleVariants),
      battleVariants[0],
    ),
  }),
});
