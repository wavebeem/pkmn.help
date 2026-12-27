import { useSyncExternalStore } from "react";
import * as v from "valibot";

type StorageKind = "local" | "session" | "memory";

function getBackend(kind: StorageKind): Storage | undefined {
  try {
    if (kind === "local") return globalThis.localStorage;
    if (kind === "session") return globalThis.sessionStorage;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error(`Error accessing storage backend '${kind}'`, err);
  }
  return undefined;
}

type BaseSchema = v.GenericSchema<unknown, Record<string, unknown>>;

type CreateStorageOptions<T extends BaseSchema> = {
  key: string;
  schema: T;
  storage: StorageKind;
};

export function createStorage<T extends BaseSchema>({
  key: storageKey,
  schema,
  storage,
}: CreateStorageOptions<T>): {
  get: () => v.InferOutput<T>;
  update: (patch: Partial<v.InferOutput<T>>) => void;
  useStorage: () => v.InferOutput<T>;
} {
  type Values = v.InferOutput<T>;
  const defaults = v.parse(schema, {});
  const backend = getBackend(storage);
  const listeners = new Set<() => void>();

  function read(): Values {
    if (!backend) {
      return defaults;
    }
    try {
      const raw = backend.getItem(storageKey);
      if (raw === null) {
        return defaults;
      }
      return v.parse(schema, JSON.parse(raw));
    } catch {
      return defaults;
    }
  }

  let current = read();

  function emit(): void {
    for (const listener of listeners) {
      listener();
    }
  }

  if (storage === "local" && globalThis.addEventListener) {
    globalThis.addEventListener("storage", (event) => {
      if (event.key === storageKey) {
        current = read();
        emit();
      }
    });
  }

  function get(): Values {
    return current;
  }

  function update(patch: Partial<Values>): void {
    const raw = JSON.stringify({ ...current, ...patch });
    current = v.parse(schema, JSON.parse(raw));
    if (backend) {
      try {
        backend.setItem(storageKey, raw);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error(`Error writing to storage backend '${storage}'`, err);
      }
    }
    emit();
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }

  function useStorage(): Values {
    const store = useSyncExternalStore(subscribe, get);
    return store;
  }

  return { get, update, useStorage };
}
