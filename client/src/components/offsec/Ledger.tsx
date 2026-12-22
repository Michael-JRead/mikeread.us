import { cveIdCount } from "virtual:site-facts";
import RowIndex from "@/components/dossier/RowIndex";
import { Chips, Select } from "@/components/dossier/controls";
import {
  cveIdsOf,
  idCountOf,
  type PublishedFinding,
  type VendorInfo,
} from "@/data/cve";
import { groupBy } from "@/lib/groupBy";
import { plural } from "@/lib/plural";
import LedgerRow, { IdLine } from "./LedgerRow";
import {
  BY_BAND,
  BY_PRODUCT,
  SORTS,
  TAIL_HEAD,
  TAIL_THRESHOLD,
  productOf,
} from "./ledger";
import type { LedgerApi } from "./useLedgerState";

export const CVE_IDS: [string, string] = ["CVE ID", "CVE IDs"];

const PRODUCT_OPTIONS: [string, string][] = [
  ["", "All products"],
  ...BY_PRODUCT.map(({ vendor, count }): [string, string] => [
    vendor.key,
    `${vendor.name} (${count})`,
  ]),
];

function ProductHeading({
  product: { name, org },
  count,
  first,
}: {
  product: VendorInfo;
  count: number;
  first: boolean;
}) {
  return (
    <li className={first ? "idx-group first" : "idx-group"}>
      <h3>{name}</h3>
      <span>{org}</span>
      <span className="n">{plural(count, ...CVE_IDS)}</span>
    </li>
  );
}

/** Every published CVE ID, with filters, a search and three orders. */
export default function Ledger({ state, dispatch, rows, filtered }: LedgerApi) {
  const cut =
    !filtered && !state.showAllRows && rows.length > TAIL_THRESHOLD
      ? TAIL_HEAD
      : rows.length;
  const head = rows.slice(0, cut);
  const tail = rows.slice(cut);
  const product = BY_PRODUCT.find(p => p.vendor.key === state.vendorKey);

  const row = (d: PublishedFinding) => (
    <LedgerRow
      key={d.ref}
      d={d}
      open={state.open.has(d.ref)}
      arriving={state.arrival === d.ref}
      dispatch={dispatch}
    />
  );
  const byProduct = () =>
    [...groupBy(head, d => productOf(d).key)].flatMap(([key, group], i) => [
      <ProductHeading
        key={key}
        product={productOf(group[0])}
        count={idCountOf(group)}
        first={i === 0}
      />,
      ...group.map(row),
    ]);

  return (
    <RowIndex
      id="published-cves"
      title="The ledger"
      toolLabel="Filter the ledger"
      chips={
        <Chips
          label="Severity"
          options={BY_BAND}
          unit={CVE_IDS}
          pressed={state.sev}
          onToggle={band => dispatch({ type: "toggleSev", band })}
        />
      }
      search={{
        label: "Search the ledger",
        hint: "Search CVE, product, CWE",
        shortHint: "Search CVEs",
      }}
      q={state.q}
      onSearch={q => dispatch({ type: "setQ", q })}
      selects={
        <>
          <Select
            label="Product"
            filter
            value={state.vendorKey ?? ""}
            options={PRODUCT_OPTIONS}
            onChange={key => dispatch({ type: "setVendor", key: key || null })}
          />
          <Select
            label="Sort"
            value={state.sort}
            options={SORTS}
            onChange={sort => dispatch({ type: "setSort", sort })}
          />
        </>
      }
      unit={CVE_IDS}
      total={cveIdCount}
      shown={idCountOf(rows)}
      filtered={filtered}
      context={
        product && (
          <p className="idx-ctx">
            <b>{product.vendor.name}</b>
            {` ${product.vendor.org}`}
          </p>
        )
      }
      onClear={() => dispatch({ type: "clearFilters" })}
      rows={state.sort === "product" && !product ? byProduct() : head.map(row)}
      tail={
        tail.length > 0
          ? {
              count: idCountOf(tail),
              names: tail.flatMap(d =>
                cveIdsOf(d).map(id => <IdLine key={id} d={d} id={id} />)
              ),
            }
          : undefined
      }
      onShowAll={() => dispatch({ type: "showAll" })}
      empty="No CVEs match these filters."
      back="Back to the top of the ledger"
    />
  );
}
