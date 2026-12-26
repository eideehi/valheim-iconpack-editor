import { writable } from "svelte/store";

export type State = "show" | "hidden";

export const modal = writable<State>("hidden");

export type ConfirmOptions = { confirmLabel?: string; danger?: boolean; cancelable?: boolean };
export interface ConfirmDialogApi {
  ask(text: string, options?: ConfirmOptions): Promise<boolean>;
}
