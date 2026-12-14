"use strict";

/* ===== Basis pengetahuan (Tabel I sampai VII jurnal) ===== */
const Q = [
  "Saya merasa mudah marah karena hal-hal kecil",
  "Saya merasa bibir terasa kering",
  "Saya tidak dapat merasakan perasaan yang positif atau baik",
  "Saya merasakan kesulitan dalam bernafas seperti terengah-engah atau sesak nafas padahal tidak sedang melakukan kegiatan fisik sebelumnya",
  "Saya merasa seperti tidak bertenaga dalam melakukan kegiatan",
  "Saya merasa cenderung bereaksi berlebihan pada suatu keadaan",
  "Saya merasa goyah seperti kaki terasa pegal",
  "Saya merasa sulit untuk bersantai",
  "Ketika pada situasi tertentu saya merasakan cemas yang berlebihan tetapi jika situasi tersebut berakhir saya merasa sangat lega",
  "Saya merasa tidak ada hal yang dapat diharapkan di masa depan",
  "Saya mudah merasa kesal",
  "Saya merasa kehabisan energi karena merasa cemas",
  "Saya merasa sedih dan tertekan",
  "Saya merasa diri saya menjadi tidak sabaran dalam situasi tertentu seperti saat menunggu sesuatu",
  "Saya merasa bahwa diri saya lemas seperti mau pingsan",
  "Saya merasa diri saya kehilangan minat akan segala hal",
  "Saya merasa diri saya tidak layak",
  "Saya merasa saya mudah tersinggung",
  "Saya berkeringat berlebihan seperti tangan berkeringat padahal suhu tidak panas dan tidak sedang melakukan fisik sebelumnya",
  "Saya merasa takut tanpa alasan yang jelas",
  "Saya merasa hidup tidak bermanfaat",
  "Saya merasa sulit untuk beristirahat",
  "Saya mengalami kesulitan dalam menelan",
  "Saya merasa tidak dapat menikmati hal-hal yang saya lakukan",
  "Saya merasakan perubahan pada kegiatan jantung atau denyut nadi padahal saya tidak melakukan latihan fisik (misal: detak jantung meningkat ataupun melemah)",
  "Saya merasa kehilangan harapan dan putus asa",
  "Saya merasakan bahwa diri saya mudah marah",
  "Saya merasa saya mudah panik",
  "Saya merasa susah untuk tenang setelah ada sesuatu hal yang mengganggu saya",
  "Saya merasa takut kalau saya akan ‘terhambat’ oleh tugas-tugas sepele yang tidak biasa saya lakukan",
  "Saya merasa kesulitan untuk antusias dengan banyak hal",
  "Saya susah untuk sabar dalam menghadapi gangguan terhadap hal yang sedang saya lakukan",
  "Saya sedang merasa gelisah",
  "Saya merasa bahwa diri saya tidak berguna",
  "Saya tidak bisa memaklumi hal apapun yang menghalangi saya dalam menyelesaikan hal yang sedang saya lakukan",
  "Saya merasa takut berlebihan pada beberapa situasi tertentu",
  "Saya tidak melihat adanya impian untuk masa depan",
  "Saya merasa hidup saya tidak berarti",
  "Saya merasa diri saya mudah bimbang",
  "Saya merasa khawatir dengan situasi dimana saya mungkin menjadi panik dan mempermalukan diri sendiri",
  "Saya merasa gemetar seperti gemetar pada tangan",
  "Saya merasa susah untuk meningkatkan inisiatif dalam melakukan sesuatu"
];
const OPTS = ["Tidak mengalami", "Kadang-kadang", "Sering", "Selalu"]; // bobot 0 sampai 3
const LEVEL_NAMES = ["Normal", "Ringan", "Sedang", "Berat"];
const DISEASES = {
  P1: {
    name: "Depresi", rule: "R1",
    items: [3, 5, 10, 13, 16, 17, 21, 24, 26, 31, 34, 37, 38, 42],
    levels: [[0, 9], [10, 13], [14, 20], [21, Infinity]],
    tips: ["Jaga ritme tidur, makan, dan bergerak ringan setiap hari.", "Ceritakan perasaanmu ke orang yang kamu percaya.", "Mulai dengan satu kegiatan kecil yang dulu kamu sukai."]
  },
  P2: {
    name: "Kecemasan", rule: "R2",
    items: [2, 4, 7, 9, 15, 19, 20, 23, 25, 28, 30, 36, 40, 41],
    levels: [[0, 7], [8, 9], [10, 14], [15, Infinity]],
    tips: ["Latihan napas pelan: tarik 4 hitungan, buang 6 hitungan.", "Kurangi kafein dan begadang.", "Catat situasi yang memicu cemas supaya polanya terlihat."]
  },
  P3: {
    name: "Stres", rule: "R3",
    items: [1, 6, 8, 11, 12, 14, 18, 22, 27, 29, 32, 33, 35, 39],
    levels: [[0, 14], [15, 18], [19, 25], [26, Infinity]],
    tips: ["Pecah tugas besar menjadi bagian kecil dan beri jeda istirahat.", "Sisihkan waktu tanpa layar sebelum tidur.", "Belajar berkata tidak pada tambahan beban yang tidak mendesak."]
  }
};
const CARE_ITEMS = [21, 26, 38]; // pernyataan tentang putus asa dan hidup tidak berarti

/* ===== Penyimpanan (localStorage, dengan cadangan memori) ===== */
const mem = {};
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return k in mem ? mem[k] : d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { mem[k] = v; return false; } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { /* abaikan */ } delete mem[k]; }
};
const K_USERS = "cmg_users", K_HIST = "cmg_history", K_SESS = "cmg_session";
const users = () => store.get(K_USERS, []);
const saveUsers = (u) => store.set(K_USERS, u);
const hist = () => store.get(K_HIST, []);
const saveHistory = (x) => store.set(K_HIST, x);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const currentUser = () => { const id = store.get(K_SESS, null); return id ? users().find((u) => u.id === id) || null : null; };
const fmtDate = (t) => new Date(t).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });

async function hashPw(pw, salt) {
  const s = salt + ":" + pw;
  try {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  } catch (e) { // cadangan bila crypto.subtle tidak tersedia
    let x = 5381;
    for (const c of s) x = ((x << 5) + x + c.charCodeAt(0)) | 0;
    return "f" + (x >>> 0).toString(16);
  }
}
async function seedAdmin() {
  if (users().length) return;
  const salt = uid();
  saveUsers([{ id: uid(), username: "admin", nama: "Administrator", role: "admin", salt, hash: await hashPw("admin123", salt), created: Date.now() }]);
}

/* ===== Elemen dan state ===== */
const $ = (s) => document.querySelector(s);
const ans = new Array(Q.length).fill(null);
let user = { nama: "", umur: 0 };
let adminTab = "users";
let afterLogin = null;
let currentPage = "beranda";

function h(tag, cls, ...kids) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  kids.forEach((k) => el.append(k));
  return el;
}
function btn(text, cls, fn) {
  const b = h("button", cls, text);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}
function link(text, href) { const a = h("a", "", text); a.href = href; return a; }
function show(view) {
  ["start", "quiz", "result"].forEach((v) => { $("#v-" + v).hidden = v !== view; });
  window.scrollTo(0, 0);
}
const rangeText = (levels) =>
  levels.map(([a, b], i) => `${LEVEL_NAMES[i]} ${b === Infinity ? "≥ " + a : a + "–" + b}`).join(", ");

/* ===== Kuesioner ===== */
function buildQuiz() {
  Q.forEach((text, i) => {
    const fs = h("fieldset", "q");
    fs.id = "q" + i;
    fs.append(h("legend", "", h("span", "num", String(i + 1)), h("span", "qt", text)));
    const opts = h("div", "opts");
    OPTS.forEach((label, w) => {
      const input = h("input");
      input.type = "radio"; input.name = "q" + i; input.value = w;
      opts.append(h("label", "opt", input, h("span", "", label)));
    });
    fs.append(opts);
    $("#qs").append(fs);
  });
}
function updateProgress() {
  const n = ans.filter((a) => a !== null).length;
  $("#prog-text").textContent = `${n} dari ${Q.length} terjawab`;
  $("#prog-bar").style.width = (n / Q.length * 100) + "%";
}

/* ===== Mesin inferensi: backward chaining ===== */
/* Tujuan (penyakit) dibuktikan mundur lewat aturannya: cari gejala yang
   terpenuhi (bobot > 0), jumlahkan bobot, lalu cocokkan dengan tingkatan. */
function prove(id, a) {
  const d = DISEASES[id];
  const hits = d.items.filter((g) => a[g - 1] > 0);
  const sum = d.items.reduce((s, g) => s + a[g - 1], 0);
  const lv = d.levels.findIndex(([lo, hi]) => sum >= lo && sum <= hi);
  return { id, d, hits, sum, lv };
}
const proveAll = (a) => Object.keys(DISEASES).map((id) => prove(id, a));
const topOf = (results) => [...results].sort((x, y) => y.lv - x.lv || y.sum - x.sum)[0];

function levelText(d, lv) {
  if (lv === 0) return `Skor ${d.name.toLowerCase()}-mu masih dalam rentang normal.`;
  if (lv === 1) return `Ada tanda ${d.name.toLowerCase()} tingkat ringan. Perhatikan dan lakukan perawatan diri.`;
  if (lv === 2) return `Ada tanda ${d.name.toLowerCase()} tingkat sedang. Sebaiknya bicara dengan orang tepercaya dan pertimbangkan konsultasi profesional.`;
  return `Ada tanda ${d.name.toLowerCase()} tingkat berat. Sebaiknya segera konsultasi ke psikolog, psikiater, atau puskesmas.`;
}

function resultCard(r, a, isTop) {
  const { d, sum, lv, id } = r;
  const max = d.items.length * 3;
  const card = h("div", "card" + (isTop ? " top" : ""));
  const head = h("div", "res", h("h2", "", `${id} · ${d.name}`), h("span", "lvl lv" + lv, LEVEL_NAMES[lv]));
  head.firstChild.style.margin = "0";
  const meter = h("div", "meter lv" + lv);
  const fill = h("i"); fill.style.width = Math.max(sum / max * 100, 2) + "%";
  meter.append(fill);
  card.append(head, meter, h("div", "muted", `Total bobot ${sum} dari ${max}`), h("p", "", levelText(d, lv)));
  card.append(h("div", "", h("b", "", "Yang bisa kamu lakukan")));
  const ul = h("ul", "tips");
  d.tips.forEach((t) => ul.append(h("li", "", t)));
  card.append(ul);

  return card;
}

/* Menyusun isi hasil (dipakai di Beranda dan di detail Riwayat) */
function buildResult(a, nama, umur) {
  const results = proveAll(a);
  const top = topOf(results);
  const title = `Hasil untuk ${nama}, ${umur} tahun`;
  const summary = top.lv === 0
    ? "Ketiga aspek masih dalam rentang normal. Tetap jaga kebiasaan baikmu."
    : `Yang paling menonjol: ${top.d.name} tingkat ${LEVEL_NAMES[top.lv]}. Rinciannya ada di bawah.`;
  let care = null;
  if (CARE_ITEMS.some((g) => a[g - 1] >= 2)) {
    const wa = link("085702468014", "https://wa.me/6285702468014");
    wa.target = "_blank"; wa.rel = "noopener";
    care = h("div", "note",
      "Beberapa jawabanmu menyangkut perasaan putus asa atau hidup yang terasa tidak berarti. Kamu tidak harus menghadapinya sendirian. Hubungi WhatsApp ", wa,
      " atau datangi rumah saya, biar saya jamu. Bila keadaannya darurat, datangi IGD terdekat.");
  }
  const cards = results.map((r) => resultCard(r, a, top.lv > 0 && r === top));
  return { results, top, title, summary, care, cards };
}

function pills(results) {
  const box = h("div", "pills");
  results.forEach((r) => box.append(h("span", "lvl lv" + r.lv, `${r.d.name}: ${LEVEL_NAMES[r.lv]}`)));
  return box;
}

function showResult() {
  const R = buildResult(ans, user.nama, user.umur);
  $("#r-title").textContent = R.title;
  $("#r-sum").textContent = R.summary;
  $("#r-care").replaceChildren(...(R.care ? [R.care] : []));
  $("#r-cards").replaceChildren(...R.cards);

  const me = currentUser();
  const sv = $("#r-save");
  sv.replaceChildren();
  if (me) {
    const ok = saveHistory([...hist(), { id: uid(), userId: me.id, nama: user.nama, umur: user.umur, ans: [...ans], date: Date.now() }]);
    sv.append(ok
      ? h("div", "note info", "Hasil ini sudah tersimpan di ", link("Riwayat", "#riwayat"), ".")
      : h("div", "note", "Penyimpanan di browser ini gagal, jadi hasil belum masuk Riwayat."));
  } else {
    sv.append(h("div", "note info", "Hasil ini belum tersimpan. ", link("Masuk atau daftar", "#login"), " supaya tersimpan di Riwayat."));
  }
  show("result");
}

/* ===== Dialog (ubah, hapus, detail) ===== */
const dlg = $("#dlg");
function openDialog({ title, body, okText, danger, cancelText, onOk }) {
  $("#dlg-title").textContent = title;
  $("#dlg-body").replaceChildren(body);
  $("#dlg-err").textContent = "";
  const ok = $("#dlg-ok");
  ok.hidden = !okText; ok.textContent = okText || ""; ok.className = danger ? "danger" : "";
  $("#dlg-cancel").textContent = cancelText || "Batal";
  dlg._onOk = onOk || null;
  dlg.showModal();
  const first = dlg.querySelector("input,select");
  if (first) first.focus();
}
$("#dlg-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!dlg._onOk) return;
  const err = await dlg._onOk();
  if (err) $("#dlg-err").textContent = err; else dlg.close();
});
$("#dlg-cancel").addEventListener("click", () => dlg.close());

function fieldsBody(fields) {
  const box = h("div");
  fields.forEach((f) => {
    const lab = h("label", "f", f.label);
    if (f.hint) lab.append(h("small", "muted", f.hint));
    let el;
    if (f.type === "select") {
      el = h("select");
      f.options.forEach(([v, t]) => { const o = h("option", "", t); o.value = v; if (v === f.value) o.selected = true; el.append(o); });
    } else {
      el = h("input");
      el.type = f.type || "text";
      if (f.value != null) el.value = f.value;
      if (f.max) el.maxLength = f.max;
      if (f.autocomplete) el.autocomplete = f.autocomplete;
    }
    el.id = "d-" + f.id;
    lab.append(el);
    box.append(lab);
  });
  return box;
}
const dv = (id) => $("#d-" + id).value;
const rerender = () => route(true);

/* ===== Aksi data: riwayat ===== */
function canManage(rec) {
  const me = currentUser();
  return !!me && (me.role === "admin" || rec.userId === me.id);
}
function viewRecord(rec) {
  const R = buildResult(rec.ans, rec.nama, rec.umur);
  const body = h("div", "", h("div", "card", h("h2", "", R.title), h("p", "muted", "Dites pada " + fmtDate(rec.date)), h("p", "", R.summary)));
  if (R.care) body.append(R.care);
  R.cards.forEach((c) => body.append(c));
  openDialog({ title: "Detail tes", body, cancelText: "Tutup" });
}
function editRecord(rec) {
  if (!canManage(rec)) return;
  openDialog({
    title: "Ubah data tes",
    body: fieldsBody([
      { id: "nama", label: "Nama", value: rec.nama, max: 40 },
      { id: "umur", label: "Umur", type: "number", value: rec.umur }
    ]),
    okText: "Simpan",
    onOk() {
      const nama = dv("nama").trim(), umur = parseInt(dv("umur"), 10);
      if (!nama) return "Nama tidak boleh kosong.";
      if (!(umur >= 10 && umur <= 60)) return "Umur harus antara 10 sampai 60 tahun.";
      const hs = hist(), r = hs.find((x) => x.id === rec.id);
      if (!r || !canManage(r)) return "Data tidak ditemukan.";
      r.nama = nama; r.umur = umur; r.updated = Date.now();
      if (!saveHistory(hs)) return "Gagal menyimpan ke browser.";
      rerender();
    }
  });
}
function deleteRecord(rec) {
  if (!canManage(rec)) return;
  openDialog({
    title: "Hapus riwayat?",
    body: h("p", "", `Hasil tes ${rec.nama} (${fmtDate(rec.date)}) akan dihapus dan tidak bisa dikembalikan.`),
    okText: "Hapus", danger: true,
    onOk() {
      if (!saveHistory(hist().filter((x) => x.id !== rec.id))) return "Gagal menyimpan ke browser.";
      rerender();
    }
  });
}

/* ===== Aksi data: pengguna (admin) ===== */
const isAdmin = () => { const me = currentUser(); return !!me && me.role === "admin"; };
function editUser(u) {
  if (!isAdmin()) return;
  openDialog({
    title: `Ubah pengguna: ${u.username}`,
    body: fieldsBody([
      { id: "nama", label: "Nama", value: u.nama, max: 40 },
      { id: "role", label: "Peran", type: "select", value: u.role, options: [["user", "Pengguna"], ["admin", "Admin"]] },
      { id: "pw", label: "Kata sandi baru", type: "password", hint: "Kosongkan jika tidak ingin mengganti", autocomplete: "new-password" }
    ]),
    okText: "Simpan",
    async onOk() {
      const nama = dv("nama").trim(), role = dv("role"), pw = dv("pw");
      if (!nama) return "Nama tidak boleh kosong.";
      if (pw && pw.length < 6) return "Kata sandi baru minimal 6 karakter.";
      const us = users(), t = us.find((x) => x.id === u.id);
      if (!t) return "Pengguna tidak ditemukan.";
      if (t.role === "admin" && role !== "admin" && us.filter((x) => x.role === "admin").length <= 1)
        return "Tidak bisa menurunkan admin terakhir.";
      t.nama = nama; t.role = role;
      if (pw) { t.salt = uid(); t.hash = await hashPw(pw, t.salt); }
      if (!saveUsers(us)) return "Gagal menyimpan ke browser.";
      renderNav();
      rerender();
    }
  });
}
function deleteUser(u) {
  if (!isAdmin()) return;
  const me = currentUser();
  const n = hist().filter((x) => x.userId === u.id).length;
  openDialog({
    title: "Hapus pengguna?",
    body: h("p", "", `Akun ${u.username} akan dihapus beserta ${n} riwayat tesnya. Tindakan ini tidak bisa dikembalikan.`),
    okText: "Hapus", danger: true,
    onOk() {
      const us = users(), t = us.find((x) => x.id === u.id);
      if (!t) return "Pengguna tidak ditemukan.";
      if (t.id === me.id) return "Kamu tidak bisa menghapus akunmu sendiri.";
      if (t.role === "admin" && us.filter((x) => x.role === "admin").length <= 1) return "Tidak bisa menghapus admin terakhir.";
      saveUsers(us.filter((x) => x.id !== u.id));
      saveHistory(hist().filter((x) => x.userId !== u.id));
      rerender();
    }
  });
}

/* ===== Halaman Riwayat ===== */
function recordRow(rec) {
  const results = proveAll(rec.ans), top = topOf(results);
  const card = h("div", "card rec");
  const head = h("div", "res",
    h("div", "", h("b", "", `${rec.nama}, ${rec.umur} tahun`), h("div", "muted", fmtDate(rec.date) + (rec.updated ? " · diubah" : ""))),
    h("span", "lvl lv" + top.lv, top.lv === 0 ? "Normal" : `${top.d.name} ${LEVEL_NAMES[top.lv]}`));
  const acts = h("div", "row-actions",
    btn("Lihat", "sm ghost", () => viewRecord(rec)),
    btn("Ubah", "sm ghost", () => editRecord(rec)),
    btn("Hapus", "sm danger", () => deleteRecord(rec)));
  card.append(head, pills(results), acts);
  return card;
}
function renderHistory() {
  const me = currentUser();
  const mine = hist().filter((x) => x.userId === me.id).sort((a, b) => b.date - a.date);
  const box = $("#hist-list");
  box.replaceChildren();
  if (!mine.length) {
    box.append(h("div", "card", h("p", "", "Belum ada riwayat. Kerjakan tes di ", link("Beranda", "#beranda"), " dan hasilnya akan tersimpan di sini.")));
    return;
  }
  box.append(h("p", "muted", `${mine.length} hasil tersimpan`));
  mine.forEach((r) => box.append(recordRow(r)));
}

/* ===== Halaman Admin ===== */
function renderAdmin() {
  const us = users(), hs = hist();
  const byId = Object.fromEntries(us.map((u) => [u.id, u]));
  const box = $("#admin-body");
  box.replaceChildren();
  box.append(h("div", "stats",
    h("div", "card", h("b", "", String(us.length)), h("div", "muted", "Pengguna")),
    h("div", "card", h("b", "", String(hs.length)), h("div", "muted", "Hasil tes"))));
  const tabs = h("div", "tabs");
  [["users", "Pengguna"], ["hist", "Semua riwayat"]].forEach(([k, label]) => {
    const t = btn(label, "tab" + (adminTab === k ? " on" : ""), () => { adminTab = k; renderAdmin(); });
    tabs.append(t);
  });
  box.append(tabs);

  const table = h("table");
  const wrap = h("div", "scroll", table);
  if (adminTab === "users") {
    table.append(h("tr", "", ...["Username", "Nama", "Peran", "Tes", "Aksi"].map((x) => h("th", "", x))));
    us.forEach((u) => {
      const n = hs.filter((x) => x.userId === u.id).length;
      table.append(h("tr", "",
        h("td", "", u.username), h("td", "", u.nama), h("td", "", u.role === "admin" ? "Admin" : "Pengguna"), h("td", "", String(n)),
        h("td", "", h("div", "row-actions", btn("Ubah", "sm ghost", () => editUser(u)), btn("Hapus", "sm danger", () => deleteUser(u))))));
    });
  } else {
    table.append(h("tr", "", ...["Waktu", "Akun", "Nama", "Umur", "Hasil teratas", "Aksi"].map((x) => h("th", "", x))));
    [...hs].sort((a, b) => b.date - a.date).forEach((r) => {
      const top = topOf(proveAll(r.ans));
      table.append(h("tr", "",
        h("td", "", fmtDate(r.date)), h("td", "", byId[r.userId] ? byId[r.userId].username : "(dihapus)"),
        h("td", "", r.nama), h("td", "", String(r.umur)),
        h("td", "", h("span", "lvl lv" + top.lv, top.lv === 0 ? "Normal" : `${top.d.name} ${LEVEL_NAMES[top.lv]}`)),
        h("td", "", h("div", "row-actions", btn("Lihat", "sm ghost", () => viewRecord(r)), btn("Ubah", "sm ghost", () => editRecord(r)), btn("Hapus", "sm danger", () => deleteRecord(r))))));
    });
    if (!hs.length) table.append(h("tr", "", h("td", "", "Belum ada riwayat.")));
  }
  box.append(wrap);
}

/* ===== Navigasi (hash) ===== */
const PAGES = ["beranda", "riwayat", "login", "admin"];
function renderNav() {
  const me = currentUser();
  $("#nav-admin").hidden = !(me && me.role === "admin");
  $("#nav-login").hidden = !!me;
  $("#nav-logout").hidden = !me;
  $("#nav-user").hidden = !me;
  $("#nav-user").textContent = me ? "Halo, " + me.nama : "";
  $("#guest-hint").hidden = !!me;
}
function route(keepScroll) {
  let p = (location.hash || "#beranda").slice(1);
  if (!PAGES.includes(p)) p = "beranda";
  const me = currentUser();
  if (p === "riwayat" && !me) { afterLogin = "riwayat"; $("#login-msg").textContent = "Masuk dulu untuk melihat riwayat tesmu."; p = "login"; }
  else if (p === "admin" && !(me && me.role === "admin")) { p = me ? "beranda" : "login"; }
  else if (p === "login" && me) p = "beranda";
  if (p !== "login") $("#login-msg").textContent = "";
  currentPage = p;
  PAGES.forEach((x) => { $("#p-" + x).hidden = x !== p; });
  document.querySelectorAll("#menu [data-p]").forEach((a) => {
    if (a.dataset.p === p) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  try { if ("#" + p !== location.hash) window.history.replaceState(null, "", "#" + p); } catch (e) { /* abaikan */ }
  if (p === "beranda" && me && !$("#nama").value && !$("#v-start").hidden) $("#nama").value = me.nama;
  if (p === "riwayat") renderHistory();
  if (p === "admin") renderAdmin();
  if (!keepScroll) window.scrollTo(0, 0);
}
window.addEventListener("hashchange", () => route());

$("#burger").addEventListener("click", () => {
  const open = $("#menu").classList.toggle("open");
  $("#burger").setAttribute("aria-expanded", String(open));
});
$("#menu").addEventListener("click", (e) => {
  if (e.target.closest("a,button")) { $("#menu").classList.remove("open"); $("#burger").setAttribute("aria-expanded", "false"); }
});

/* ===== Masuk, daftar, keluar ===== */
function setAuthTab(t) {
  const login = t === "in";
  $("#f-login").hidden = !login; $("#f-reg").hidden = login;
  $("#tab-in").classList.toggle("on", login); $("#tab-up").classList.toggle("on", !login);
  $("#tab-in").setAttribute("aria-selected", String(login)); $("#tab-up").setAttribute("aria-selected", String(!login));
}
$("#tab-in").addEventListener("click", () => setAuthTab("in"));
$("#tab-up").addEventListener("click", () => setAuthTab("up"));

function startSession(u) {
  store.set(K_SESS, u.id);
  $("#login-msg").textContent = "";
  renderNav();
  const dest = afterLogin || "beranda";
  afterLogin = null;
  location.hash = "#" + dest;
  route();
}
$("#f-login").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = $("#l-user").value.trim().toLowerCase(), pw = $("#l-pass").value;
  const u = users().find((x) => x.username === name);
  if (!u || (await hashPw(pw, u.salt)) !== u.hash) { $("#err-login").textContent = "Username atau kata sandi salah."; return; }
  $("#err-login").textContent = "";
  $("#f-login").reset();
  startSession(u);
});
$("#f-reg").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nama = $("#r-nama").value.trim(), name = $("#r-user").value.trim().toLowerCase(), pw = $("#r-pass").value;
  const err = $("#err-reg");
  if (!nama) { err.textContent = "Isi namamu dulu ya."; return; }
  if (!/^[a-z0-9_]{3,20}$/.test(name)) { err.textContent = "Username 3 sampai 20 karakter: huruf kecil, angka, atau garis bawah."; return; }
  if (pw.length < 6) { err.textContent = "Kata sandi minimal 6 karakter."; return; }
  const us = users();
  if (us.some((x) => x.username === name)) { err.textContent = "Username itu sudah dipakai."; return; }
  const salt = uid();
  const u = { id: uid(), username: name, nama, role: "user", salt, hash: await hashPw(pw, salt), created: Date.now() };
  us.push(u);
  if (!saveUsers(us)) { err.textContent = "Gagal menyimpan ke browser."; return; }
  err.textContent = "";
  $("#f-reg").reset();
  setAuthTab("in");
  startSession(u);
});
$("#nav-logout").addEventListener("click", () => {
  store.del(K_SESS);
  renderNav();
  location.hash = "#beranda";
  route();
});

/* ===== Peristiwa tes ===== */
$("#f-start").addEventListener("submit", (e) => {
  e.preventDefault();
  const nama = $("#nama").value.trim();
  const umur = parseInt($("#umur").value, 10);
  if (!nama) return void ($("#err-start").textContent = "Isi namamu dulu ya.");
  if (!(umur >= 10 && umur <= 60)) return void ($("#err-start").textContent = "Isi umur antara 10 sampai 60 tahun.");
  $("#err-start").textContent = "";
  user = { nama, umur };
  show("quiz");
});

$("#qs").addEventListener("change", (e) => {
  const i = parseInt(e.target.name.slice(1), 10);
  ans[i] = parseInt(e.target.value, 10);
  $("#q" + i).classList.remove("missing");
  $("#err-quiz").textContent = "";
  updateProgress();
});

$("#btn-submit").addEventListener("click", () => {
  const missing = ans.map((a, i) => (a === null ? i : -1)).filter((i) => i >= 0);
  if (missing.length) {
    missing.forEach((i) => $("#q" + i).classList.add("missing"));
    $("#err-quiz").textContent = `Masih ada ${missing.length} pernyataan yang belum dijawab.`;
    $("#q" + missing[0]).scrollIntoView({ block: "center" });
    return;
  }
  showResult();
});

$("#btn-again").addEventListener("click", () => {
  ans.fill(null);
  $("#qs").replaceChildren();
  buildQuiz();
  updateProgress();
  const me = currentUser();
  $("#nama").value = me ? me.nama : ""; $("#umur").value = "";
  show("start");
});

/* ===== Tabel basis pengetahuan ===== */
function buildRulesTable() {
  const t = $("#t-rules");
  t.append(h("tr", "", h("th", "", "Aturan"), h("th", "", "Jika salah satu gejala ada"), h("th", "", "Maka"), h("th", "", "Tingkatan (total bobot)")));
  Object.entries(DISEASES).forEach(([id, d]) => {
    t.append(h("tr", "", h("td", "", d.rule), h("td", "", d.items.map((g) => "G" + g).join(", ")),
      h("td", "", `${id} ${d.name}`), h("td", "", rangeText(d.levels))));
  });
}

/* ===== Mulai ===== */
(async function init() {
  buildQuiz();
  buildRulesTable();
  await seedAdmin();
  renderNav();
  route();
})();
