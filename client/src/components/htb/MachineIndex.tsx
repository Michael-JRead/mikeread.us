import RowIndex from "@/components/dossier/RowIndex";
import { Chips, Select } from "@/components/dossier/controls";
import MachineRow, { MachineName } from "./MachineRow";
import { BY_SYSTEM, ROWS, SORTS, TAIL_HEAD, TAIL_THRESHOLD } from "./machines";
import type { IndexApi } from "./useMachineIndex";

export const WRITE_UPS: [string, string] = ["write-up", "write-ups"];

/** Every write-up, with filters, a search and three orders. */
export default function MachineIndex({
  state,
  dispatch,
  rows,
  filtered,
}: IndexApi) {
  const cut =
    !filtered && !state.showAllRows && rows.length > TAIL_THRESHOLD
      ? TAIL_HEAD
      : rows.length;
  const tail = rows.slice(cut);

  return (
    <RowIndex
      id="walkthroughs"
      title="Write-ups"
      toolLabel="Filter the write-ups"
      chips={
        <Chips
          label="Operating system"
          options={BY_SYSTEM}
          unit={WRITE_UPS}
          pressed={state.os ? [state.os] : []}
          onToggle={os => dispatch({ type: "toggleOs", os })}
        />
      }
      search={{
        label: "Search write-ups",
        hint: "Search machine, technique, CVE",
        shortHint: "Search write-ups",
      }}
      q={state.q}
      onSearch={q => dispatch({ type: "setQ", q })}
      selects={
        <Select
          label="Sort write-ups"
          value={state.sort}
          options={SORTS}
          onChange={sort => dispatch({ type: "setSort", sort })}
        />
      }
      unit={WRITE_UPS}
      total={ROWS.length}
      shown={rows.length}
      filtered={filtered}
      onClear={() => dispatch({ type: "clearFilters" })}
      rows={rows.slice(0, cut).map(w => (
        <MachineRow
          key={w.slug}
          w={w}
          open={state.open.has(w.slug)}
          arriving={state.arrival === w.slug}
          dispatch={dispatch}
        />
      ))}
      tail={
        tail.length > 0
          ? {
              count: tail.length,
              names: tail.map(w => (
                <MachineName key={w.slug} w={w} id={w.slug} />
              )),
            }
          : undefined
      }
      onShowAll={() => dispatch({ type: "showAll" })}
      empty="No write-ups match these filters."
      back="Back to the top of the index"
    />
  );
}
