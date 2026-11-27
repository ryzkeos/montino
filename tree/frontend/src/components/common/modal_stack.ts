import { useSyncExternalStore } from "react";

let stack: number[] = [];
let counter = 0;
const listeners = new Set<() => void>();

const emit = (): void => {
  const root = document.getElementById("root");
  if (root) root.inert = stack.length > 0;
  listeners.forEach((listener) => listener());
};

export const push_modal = (): number => {
  counter += 1;
  stack = [...stack, counter];
  emit();
  return counter;
};

export const pop_modal = (id: number): void => {
  stack = stack.filter((item) => item !== id);
  emit();
};

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const use_is_top_modal = (id: number | null): boolean =>
  useSyncExternalStore(subscribe, () => id !== null && stack[stack.length - 1] === id);
