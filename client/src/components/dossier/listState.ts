// What the state of the two filterable lists (/offensive-security and
// /hackthebox) has in common. Each adds its own filters and sort orders.

export interface ListState {
  q: string;
  /** Keys of the open rows. */
  open: Set<string>;
  /** Every row in full, however long the list is. */
  showAllRows: boolean;
  /** Key of the row that a #link just led to. */
  arrival: string | null;
}

export type RowAction =
  | { type: "toggleRow"; row: string }
  | { type: "openRow"; row: string }
  | { type: "clearArrival" };

export type ListAction =
  | RowAction
  | { type: "setQ"; q: string }
  | { type: "showAll" };

export const newList = (): ListState => ({
  q: "",
  open: new Set(),
  showAllRows: false,
  arrival: null,
});

export function listReducer<State extends ListState>(
  state: State,
  action: ListAction
): State {
  switch (action.type) {
    case "setQ":
      return { ...state, q: action.q };
    case "toggleRow": {
      const open = new Set(state.open);
      if (!open.delete(action.row)) open.add(action.row);
      return { ...state, open };
    }
    case "openRow":
      return { ...state, open: new Set(state.open).add(action.row) };
    case "showAll":
      return { ...state, showAllRows: true };
    case "clearArrival":
      return { ...state, arrival: null };
  }
}

/** `value` put in or taken out, in the order of `all`. */
export function toggled<T>(all: T[], on: T[], value: T): T[] {
  return all.filter(v => (v === value ? !on.includes(v) : on.includes(v)));
}
