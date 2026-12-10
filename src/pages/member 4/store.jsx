import { createContext, useContext, useEffect, useState } from 'react';
import { initialState } from './data.js';

const KEY = 'diyar-member4';
const Ctx = createContext(null);

const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || initialState; }
  catch { return initialState; }
};

export function AppointmentsProvider({ children }) {
  const [state, setState] = useState(load);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* التخزين مقفول */ }
  }, [state]);

  const add = (list, item) => setState((s) => ({ ...s, [list]: [{ id: Date.now(), ...item }, ...s[list]] }));
  const update = (list, id, patch) => setState((s) => ({ ...s, [list]: s[list].map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  const remove = (list, id) => setState((s) => ({ ...s, [list]: s[list].filter((x) => x.id !== id) }));
  const clear = (list) => setState((s) => ({ ...s, [list]: [] }));

  return <Ctx.Provider value={{ ...state, add, update, remove, clear }}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
