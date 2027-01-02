import { useState } from "react";
import { KeyRound, Pencil, Plus, Power, TriangleAlert } from "lucide-react";
import { useApp, roles, type User } from "./store";
import { Badge, Header, IconBtn, Modal, Save, Table, useFilters, useForm, required } from "./ui";

export default function Accounts() {
  const { accounts, setAccounts, record, notify, current } = useApp(),
    [edit, open] = useState<User | null>(),
    [confirm, ask] = useState<User>(),
    [password, reveal] = useState(""),
    [toggle, choose] = useState<User>();
  const add = (
      <button className="primary" onClick={() => open(null)}>
        <Plus />
        Tambah akun
      </button>
    ),
    f = useFilters();
  const rows = accounts.filter(
    (a) =>
      (a.user + " " + a.name).toLowerCase().includes(f.filters.q?.toLowerCase() || "") &&
      (!f.filters.role || a.role === f.filters.role),
  );
  function update(a: User, changes: Partial<User>, text: string) {
    setAccounts(accounts.map((u) => (u === a ? { ...a, ...changes } : u)));
    notify(text);
    record("UPDATE", "app_users", a.user, text);
  }
  return (
    <>
      <Header title="Akun Pengguna" sub="Kelola akses pengguna aplikasi JINKYU.">
        {add}
      </Header>
      <div className="card filters">
        <form onSubmit={f.submit}>
          {f.input("q", "Cari nama pengguna atau nama lengkap…")}
          {f.input("role", "Role", roles)}
          {f.buttons()}
        </form>
        {f.chips()}
      </div>
      <Table
        rows={rows}
        empty={add}
        reset={f.reset}
        cols={[
          ["Nama pengguna", (a) => a.user],
          ["Nama lengkap", (a) => a.name],
          ["Role", (a) => a.role],
          ["Status", (a) => +a.active, (a) => <Badge text={a.active ? "Aktif" : "Nonaktif"} />],
          ["Login terakhir", (a) => a.last],
          [
            "Aksi",
            () => "",
            (a) => (
              <div className="row-actions">
                {a !== current && (
                  <>
                    <IconBtn label="Ubah role" onClick={() => open(a)}>
                      <Pencil />
                    </IconBtn>
                    <IconBtn
                      label={a.active ? "Nonaktifkan" : "Aktifkan"}
                      onClick={() => choose(a)}
                    >
                      <Power />
                    </IconBtn>
                  </>
                )}
                <IconBtn label="Reset kata sandi" onClick={() => ask(a)}>
                  <KeyRound />
                </IconBtn>
                {a === current && <small>Akun Anda</small>}
              </div>
            ),
          ],
        ]}
      />
      <p className="mt-4 text-sm">
        Kata sandi disimpan sebagai hash bcrypt dan tidak bisa dilihat. Anda tidak bisa
        menonaktifkan akun sendiri.
      </p>
      {edit !== undefined && <AccountForm item={edit} close={() => open(undefined)} />}
      {toggle && (
        <Modal
          title={`${toggle.active ? "Nonaktifkan" : "Aktifkan"} akun ${toggle.user}?`}
          close={() => choose(undefined)}
        >
          <p>Pengguna {toggle.active ? "tidak lagi dapat" : "akan dapat"} masuk ke aplikasi.</p>
          <footer>
            <button onClick={() => choose(undefined)}>Batal</button>
            <button
              className={toggle.active ? "danger" : "primary"}
              onClick={() => {
                update(
                  toggle,
                  { active: !toggle.active },
                  toggle.active ? "Akun dinonaktifkan" : "Akun diaktifkan",
                );
                choose(undefined);
              }}
            >
              {toggle.active && <TriangleAlert />}
              {toggle.active ? "Nonaktifkan" : "Aktifkan"} akun
            </button>
          </footer>
        </Modal>
      )}
      {confirm && (
        <Modal title={`Reset kata sandi ${confirm.user}?`} close={() => ask(undefined)}>
          <p>
            Kata sandi lama tidak bisa digunakan lagi. Kata sandi sementara hanya ditampilkan satu
            kali.
          </p>
          <footer>
            <button onClick={() => ask(undefined)}>Batal</button>
            <button
              className="primary"
              onClick={() => {
                const code = "Demo-" + crypto.randomUUID().slice(0, 8);
                update(confirm, { demo: code }, "Kata sandi berhasil direset");
                reveal(code);
                ask(undefined);
              }}
            >
              Reset kata sandi
            </button>
          </footer>
        </Modal>
      )}
      {password && (
        <Modal title="Kata sandi sementara">
          <p>Catat sekarang. Kata sandi ini tidak akan ditampilkan lagi.</p>
          <code className="notice mt-4">{password}</code>
          <footer>
            <button className="primary" onClick={() => reveal("")}>
              Tutup
            </button>
          </footer>
        </Modal>
      )}
    </>
  );
}
function AccountForm({ item, close }: { item: User | null; close: () => void }) {
  const { accounts, setAccounts, record, notify, simulate } = useApp();
  const { v, field, submit, busy } = useForm(item ? { role: item.role } : {}, (v) => {
    const err = required(v, item ? ["role"] : ["user", "name", "role", "pass"]);
    if (accounts.some((a) => a.user === v.user?.trim()))
      err.user = "Nama pengguna sudah digunakan.";
    return err;
  });
  function save() {
    setAccounts(
      item
        ? accounts.map((a) => (a === item ? { ...a, role: v.role } : a))
        : [
            ...accounts,
            {
              user: v.user.trim(),
              name: v.name.trim(),
              role: v.role,
              demo: v.pass,
              last: "—",
              active: true,
            },
          ],
    );
    record(
      item ? "UPDATE" : "INSERT",
      "app_users",
      item?.user ?? v.user,
      item ? "Ubah role" : "Tambah akun",
      item?.role,
      v.role,
    );
    notify("Akun berhasil disimpan");
    simulate("");
    close();
  }
  return (
    <Modal title={item ? "Ubah role · " + item.user : "Tambah akun"} close={close}>
      <form onSubmit={(e) => submit(e, save)}>
        <div className="stack">
          {!item && (
            <>
              {field("user", "Nama pengguna*")}
              {field("name", "Nama lengkap*")}
            </>
          )}
          {field("role", "Role*", roles)}
          {!item && (
            <div>
              {field("pass", "Kata sandi sementara*", undefined, "password")}
              <small>
                Kekuatan:{" "}
                {!v.pass
                  ? "—"
                  : v.pass.length < 8
                    ? "Lemah"
                    : v.pass.length >= 12 && /\d/.test(v.pass) && /[A-Z]/.test(v.pass)
                      ? "Kuat"
                      : "Sedang"}
              </small>
            </div>
          )}
        </div>
        <footer>
          <button type="button" onClick={close}>
            Batal
          </button>
          <Save busy={busy} label="Simpan akun" />
        </footer>
      </form>
    </Modal>
  );
}
