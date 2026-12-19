import { useEffect, useRef, useState, type ReactNode, type FormEvent } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Inbox,
  LoaderCircle,
  Search,
  TriangleAlert,
  X,
} from "lucide-react";
import { useApp } from "./store";
export type Values = Record<string, string>;
export function Logo({ small = false }: { small?: boolean }) {
  return (
    <div className="brand">
      <span lang="ja">人給</span>
      {!small && (
        <div>
          JINKYU<small>PT Hikari Karya</small>
        </div>
      )}
    </div>
  );
}
export function Header({
  title,
  sub,
  children,
}: {
  title: ReactNode;
  sub: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="page-heading">
      <div>
        <h1>{title}</h1>
        <p>{sub}</p>
      </div>
      <div className="actions">{children}</div>
    </header>
  );
}
export function IconBtn({
  label,
  children,
  onClick,
}: {
  label: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button type="button" className="icon-btn" title={label} aria-label={label} onClick={onClick}>
      {children}
    </button>
  );
}
export function Badge({ text }: { text: string }) {
  return (
    <span
      className={
        "badge " +
        (["Aktif", "Dibayar"].includes(text)
          ? "filled"
          : text === "Menunggu"
            ? "pending"
            : text === "Dibatalkan"
              ? "cancelled"
              : text.includes("aktif")
                ? "inactive"
                : "")
      }
    >
      {text}
    </span>
  );
}
export function Modal({
  title,
  children,
  close,
  drawer = false,
}: {
  title: ReactNode;
  children: ReactNode;
  close?: () => void;
  drawer?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-heading"
      className={drawer ? "drawer" : ""}
      onCancel={(e) => {
        e.preventDefault();
        close?.();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close?.();
      }}
    >
      <section>
        <header className="spread">
          <h2 id="dialog-heading">{title}</h2>
          {close && (
            <IconBtn label="Tutup" onClick={close}>
              <X />
            </IconBtn>
          )}
        </header>
        {children}
      </section>
    </dialog>
  );
}
export function Tabs({
  list,
  tab,
  change,
}: {
  list: string[];
  tab: number;
  change: (n: number) => void;
}) {
  return (
    <div className="tabs">
      {list.map((s, i) => (
        <button key={s} aria-pressed={tab === i} onClick={() => change(i)}>
          {s}
        </button>
      ))}
    </div>
  );
}
export function Save({ busy, label }: { busy: boolean; label: string }) {
  return (
    <button className="primary" disabled={busy}>
      {busy ? (
        <>
          <LoaderCircle className="animate-spin" />
          Menyimpan…
        </>
      ) : (
        label
      )}
    </button>
  );
}
export function useForm(initial: Values, validate: (v: Values) => Values) {
  const [v, set] = useState(initial),
    [touched, touch] = useState<Values>({}),
    [busy, wait] = useState(false);
  const errors = validate(v);
  const setField = (key: string, val: string) => set((old) => ({ ...old, [key]: val }));
  function field(
    key: string,
    label: string,
    options?: string[] | Record<string, string>,
    type = "text",
    disabled = false,
  ) {
    const props = {
      name: key,
      disabled,
      value: v[key] ?? "",
      onBlur: () => touch((t) => ({ ...t, [key]: "1" })),
      onChange: (e: { target: { value: string } }) => setField(key, e.target.value),
      "aria-invalid": !!(touched[key] && errors[key]),
    };
    return (
      <label>
        {label}
        {options ? (
          <select {...props}>
            <option value="">Pilih {label.replace("*", "").toLowerCase()}</option>
            {(Array.isArray(options) ? options.map((a) => [a, a]) : Object.entries(options)).map(
              ([val, l]) => (
                <option key={val} value={val}>
                  {l}
                </option>
              ),
            )}
          </select>
        ) : type === "textarea" ? (
          <textarea {...props} />
        ) : (
          <input type={type} {...props} />
        )}
        {touched[key] && errors[key] && (
          <strong role="alert">
            <TriangleAlert />
            {errors[key]}
          </strong>
        )}
      </label>
    );
  }
  function submit(e: FormEvent, save: () => void) {
    e.preventDefault();
    touch(errors);
    if (!Object.values(errors).some(Boolean) && !busy) {
      wait(true);
      setTimeout(() => {
        wait(false);
        save();
      }, 500);
    }
  }
  return { v, set, setField, field, submit, busy, errors, touched };
}
export function required(v: Values, keys: string[]) {
  return Object.fromEntries(
    keys.filter((k) => !v[k]?.trim()).map((k) => [k, "Wajib diisi."]),
  ) as Values;
}
export function useFilters(initial: Values = {}) {
  const [v, set] = useState(initial),
    [filters, apply] = useState(initial);
  function input(
    k: string,
    label: string,
    choices?: string[] | Record<string, string>,
    type = "text",
  ) {
    const props = {
      value: v[k] || "",
      onChange: (e: { target: { value: string } }) => set({ ...v, [k]: e.target.value }),
      "aria-label": label,
    };
    if (choices)
      return (
        <label>
          {label}
          <select {...props}>
            <option value="">Semua</option>
            {(Array.isArray(choices) ? choices.map((a) => [a, a]) : Object.entries(choices)).map(
              ([val, l]) => (
                <option key={val} value={val}>
                  {l}
                </option>
              ),
            )}
          </select>
        </label>
      );
    return type === "text" ? (
      <div className="search">
        <Search />
        <input {...props} placeholder={label} />
      </div>
    ) : (
      <label>
        {label}
        <input type={type} min={type === "number" ? 0 : undefined} {...props} />
      </label>
    );
  }
  const reset = () => {
    set(initial);
    apply({ ...initial });
  };
  const buttons = (label = "Terapkan") => (
    <div className="actions">
      <button className={label === "Cari" ? "primary" : ""}>{label}</button>
      <button type="button" className="plain" onClick={reset}>
        Reset
      </button>
    </div>
  );
  const chips = (labels: Values = {}) => (
    <div className="chips">
      {Object.entries(filters)
        .filter(([, val]) => val)
        .map(([k, val]) => (
          <button
            key={k}
            onClick={() => {
              set({ ...v, [k]: "" });
              apply({ ...filters, [k]: "" });
            }}
          >
            {labels[val] ?? val}
            <X />
          </button>
        ))}
    </div>
  );
  return {
    v,
    set,
    filters,
    input,
    buttons,
    chips,
    reset,
    apply,
    submit: (e: FormEvent) => {
      e.preventDefault();
      apply({ ...v });
    },
  };
}
export type Column<T> = [string, (row: T) => string | number, ((row: T) => ReactNode)?, boolean?];
export function Table<T>({
  rows,
  cols,
  click,
  paged = false,
  query = false,
  reset,
  loading = false,
  empty,
  footer,
  flat = false,
}: {
  rows: T[];
  cols: Column<T>[];
  click?: (r: T) => void;
  paged?: boolean;
  query?: boolean;
  reset?: () => void;
  loading?: boolean;
  empty?: ReactNode;
  footer?: ReactNode;
  flat?: boolean;
}) {
  const { scenario, simulate } = useApp();
  const [sort, order] = useState([-1, 1]),
    [page, go] = useState(0),
    [size, resize] = useState(20),
    [busy, load] = useState(paged);
  useEffect(() => {
    if (paged) {
      load(true);
      const t = setTimeout(() => load(false), 280);
      return () => clearTimeout(t);
    }
  }, [page, paged, size]);
  useEffect(() => go(0), [rows.length]);
  const [idx, dir] = sort,
    start = paged ? page * size : 0;
  const sorted =
    idx < 0 || !cols[idx]
      ? rows
      : [...rows].sort((a, b) => {
          const fn = cols[idx][1];
          return String(fn(a)).localeCompare(String(fn(b)), "id", { numeric: true }) * dir;
        });
  const list = paged ? sorted.slice(start, start + size) : sorted;
  const waiting = busy || loading || scenario === "loading",
    failed = scenario === "error",
    blank = scenario === "empty";
  const action = () => {
    simulate("");
    if (!failed) reset?.();
  };
  return (
    <div className={flat ? "" : "card table-card"}>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {cols.map(([name, , , right], i) => (
                <th
                  key={name}
                  className={
                    right
                      ? "number"
                      : name === "Aksi" && i === cols.length - 1
                        ? "action-header"
                        : ""
                  }
                >
                  {name === "Aksi" && i === cols.length - 1 ? (
                    name
                  ) : (
                    <button
                      onClick={() => {
                        order([i, idx === i ? -dir : 1]);
                        go(0);
                      }}
                    >
                      {name}
                      {idx !== i ? <ArrowUpDown /> : dir > 0 ? <ArrowUp /> : <ArrowDown />}
                    </button>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {waiting ? (
              Array.from({ length: 5 }, (_, i) => (
                <tr key={i}>
                  {cols.map(([n]) => (
                    <td key={n}>
                      <div className="skeleton" />
                    </td>
                  ))}
                </tr>
              ))
            ) : failed || blank || !list.length ? (
              <tr>
                <td colSpan={cols.length}>
                  <div className="empty">
                    {failed ? <CircleAlert /> : <Inbox />}
                    {failed
                      ? "Gagal memuat data. Periksa koneksi ke server."
                      : blank || !reset
                        ? "Belum ada data."
                        : "Tidak ada hasil untuk filter ini."}
                    {!failed && blank && empty}
                    {(failed || blank || reset) && (
                      <button onClick={action}>
                        {failed ? "Coba lagi" : blank ? "Kembali ke daftar" : "Reset filter"}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              list.map((r, i) => (
                <tr
                  key={i}
                  tabIndex={click ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (e.target === e.currentTarget && e.key === "Enter") click?.(r);
                  }}
                  className={click ? "clickable" : ""}
                  onClick={() => click?.(r)}
                >
                  {cols.map(([name, value, render, right]) => (
                    <td key={name} className={right ? "number" : ""}>
                      {render ? render(r) : value(r)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
          {!waiting && !failed && !blank && !!list.length && footer}
        </table>
      </div>
      {paged && !waiting && !failed && !blank && !!rows.length && (
        <div className="pagination">
          <span>
            Menampilkan {start + 1}–{start + list.length}
          </span>
          <div className="actions">
            <button disabled={!page} onClick={() => go(page - 1)}>
              <ChevronLeft />
              Sebelumnya
            </button>
            Halaman {page + 1}
            <button disabled={start + size >= rows.length} onClick={() => go(page + 1)}>
              Berikutnya
              <ChevronRight />
            </button>
            <select
              aria-label="Jumlah baris"
              value={size}
              onChange={(e) => {
                resize(+e.target.value);
                go(0);
              }}
            >
              {[20, 50, 100].map((n) => (
                <option key={n} value={n}>
                  {n} baris
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
      {query && <p className="query">Waktu query: 14 ms · memakai index</p>}
    </div>
  );
}
