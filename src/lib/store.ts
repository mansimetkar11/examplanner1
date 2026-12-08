import { useSyncExternalStore } from "react";
import { makeSeed } from "./demo/seed";
import type { AppNotification, AppState, Session } from "./types";

/**
 * Local prototype store. All data lives in the browser (localStorage).
 * To move to a real backend, replace `update`/`getState` consumers with API calls.
 */
const DATA_KEY = "examplanner.data.v1";
const SESSION_KEY = "examplanner.session";

interface Store {
  ready: boolean;
  data: AppState;
  session: Session | null;
}

let store: Store | null = null;
const listeners = new Set<() => void>();

function get(): Store {
  if (!store) store = { ready: false, data: makeSeed(), session: null };
  return store;
}
const serverStore: { s: Store | null } = { s: null };
function getServer(): Store {
  if (!serverStore.s) serverStore.s = { ready: false, data: makeSeed(), session: null };
  return serverStore.s;
}

function emit() {
  listeners.forEach((l) => l());
}

export function initStore() {
  const s = get();
  if (s.ready) return;
  let data = s.data;
  let session: Session | null = null;
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (raw) data = { ...data, ...JSON.parse(raw) };
    const sess = localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);
    if (sess) session = JSON.parse(sess);
  } catch {
    /* ignore corrupt storage */
  }
  store = { ready: true, data, session };
  emit();
}

export function update(fn: (d: AppState) => AppState) {
  const s = get();
  const data = fn(s.data);
  store = { ...s, data };
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(data));
  } catch {
    /* storage full */
  }
  emit();
}

export function resetDemoData() {
  const data = makeSeed();
  localStorage.removeItem(DATA_KEY);
  store = { ...get(), data };
  emit();
}

export function setSession(session: Session | null, remember = true) {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  if (session) (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(session));
  store = { ...get(), session };
  emit();
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useStore(): Store {
  return useSyncExternalStore(subscribe, get, getServer);
}
export function useData(): AppState {
  return useStore().data;
}
export function getData(): AppState {
  return get().data;
}

let idc = 0;
export function uid(prefix = "id") {
  idc++;
  return `${prefix}${Date.now().toString(36)}${idc}`;
}

export function notify(n: Omit<AppNotification, "id" | "createdAt" | "readBy">) {
  update((d) => ({
    ...d,
    notifications: [{ ...n, id: uid("n"), createdAt: new Date().toISOString(), readBy: [] }, ...d.notifications],
  }));
}

export function notificationsFor(d: AppState, session: Session) {
  return d.notifications.filter(
    (n) => n.audience === "all" || n.audience === session.role || n.audience === session.userId,
  );
}
