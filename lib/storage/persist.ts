import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
function unavailable() {
  if (typeof window !== "undefined")
    window.dispatchEvent(new Event("hueforge-storage-error"));
}
function storage(): Storage | null {
  if (typeof window === "undefined") return null;
  return window.localStorage ?? null;
}
export const broken = new Set<string>();
export function saved<T extends object>(
  name: string,
  initial: T,
  valid: (value: unknown) => boolean,
) {
  type State = {
    data: T;
    update: (patch: Partial<T>) => void;
    reset: () => void;
  };
  const key = "hueforge:v1:" + name;
  const check = (v: unknown): v is { data: T } =>
    !!v && typeof v === "object" && "data" in v && valid(v.data);
  return create<State>()(
    persist<State, [], [], { data: T }>(
      (set) => ({
        data: initial,
        update: (patch) =>
          set((state) => ({ data: { ...state.data, ...patch } })),
        reset: () => set({ data: initial }),
      }),
      {
        name: key,
        version: 1,
        skipHydration: true,
        storage: createJSONStorage(() => ({
          getItem(name) {
            try {
              return storage()?.getItem(name) ?? null;
            } catch {
              unavailable();
              return null;
            }
          },
          setItem(name, value) {
            try {
              storage()?.setItem(name, value);
            } catch {
              unavailable();
            }
          },
          removeItem(name) {
            try {
              storage()?.removeItem(name);
            } catch {
              unavailable();
            }
          },
        })),
        partialize: (s) => ({ data: s.data }),
        migrate: (v) => {
          if (check(v)) return v;
          broken.add(key);
          return { data: initial };
        },
        merge: (v, s) => {
          if (v === undefined) return s;
          if (check(v)) return { ...s, data: v.data };
          broken.add(key);
          return s;
        },
        onRehydrateStorage: () => (_, error) => {
          if (error) {
            broken.add(key);
            try {
              storage()?.removeItem(key);
            } catch {
              broken.add(key);
            }
          }
        },
      },
    ),
  );
}
export function matches(value: unknown, template: object) {
  if (!value || typeof value !== "object") return false;
  return Object.entries(template).every(([key, example]) => {
    const field = (value as Record<string, unknown>)[key];
    return (
      typeof field === typeof example &&
      (typeof field !== "number" || Number.isFinite(field)) &&
      (!Array.isArray(example) || Array.isArray(field))
    );
  });
}
