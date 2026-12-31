// ====== GANTI DATA DI SINI ======
const CONFIG = {
  wanita: "Sinta Lestari", pria: "Raka Pratama", pasangan: "Sinta & Raka",
  ortuWanita: "Putri Bapak (nama) dan Ibu (nama)", ortuPria: "Putra Bapak (nama) dan Ibu (nama)",
  waktu: "2027-03-14T09:00:00+07:00",
  lokasi: "Nama venue, alamat lengkap",
  bank: "Nama Bank", rekening: "0000000000", pemilik: "Nama pemilik",
  whatsapp: "", // contoh: 628123456789
  scriptURL: "", // URL Google Apps Script Web App (/exec)
  cerita: [["2021", "Pertemuan pertama", "Sebuah sapaan sederhana."], ["2023", "Bersama", "Belajar saling memahami."], ["2026", "Lamaran", "Satu pertanyaan, satu jawaban: iya."]],
  galeri: [1, 2, 3, 4, 5, 6].map(n => `foto/galeri${n}.jpg`)
};
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const date = new Date(CONFIG.waktu);
CONFIG.tanggal = date.toLocaleDateString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "full" });
$$("[data-k]").forEach(el => el.textContent = CONFIG[el.dataset.k]);
// Nama tamu dari ?to=Nama
const guest = new URLSearchParams(location.search).get("to");
if (guest) { $("#guest").textContent = guest; $("#rsvp [name=nama]").value = guest; }
$("#maps").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(CONFIG.lokasi);
const wa = text => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
$("#giftWa").href = wa(`Halo, saya sudah mengirim hadiah untuk ${CONFIG.pasangan}.`);

// Ilustrasi bunga
const ring = (n, d, fill) => Array.from({ length: n }, (_, i) => `<path transform="rotate(${i * 360 / n})" d="${d}" fill="${fill}"/>`).join("");
const flower = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${ring(7, "M0 0C-24-8-22-36 0-32C22-36 24-8 0 0", "#C9A6A0")}<g transform="rotate(25)">${ring(6, "M0 0C-16-5-14-25 0-22C14-25 16-5 0 0", "#dfc3bb")}</g>${ring(5, "M0 0C-9-3-8-14 0-12C8-14 9-3 0 0", "#b98d88")}</g>`;
const leaves = [20, 70, 130, 200, 260, 320].map((a, i) => `<path transform="translate(75 75) rotate(${a})" d="M0 0Q35-24 ${66 + i % 3 * 6} 0Q35 24 0 0" fill="${i % 2 ? "#A3AA91" : "#737B62"}" opacity=".85"/>`).join("");
$$(".bloom").forEach(el => el.innerHTML = `<svg viewBox="0 0 150 150">${leaves}${flower(70, 72, 1.2)}${flower(112, 100, .7)}${flower(45, 112, .55)}</svg>`);

// Foto pengganti bila file di folder foto/ belum ada
const placeholder = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><rect width="300" height="400" fill="#E9DFD0"/><text x="150" y="205" text-anchor="middle" fill="#737B62" font-size="22">Foto</text></svg>');
const safeImg = img => { const swap = () => { img.onerror = null; img.src = placeholder; }; img.onerror = swap; if (img.complete && !img.naturalWidth) swap(); };
$$(".person img").forEach(safeImg);
CONFIG.galeri.forEach((src, i) => {
  const img = new Image(); img.alt = "Galeri " + (i + 1); safeImg(img); img.src = src;
  img.onclick = () => { $("#light img").src = img.src; $("#light").showModal(); };
  $("#gallery").append(img);
});
$("#light button").onclick = () => $("#light").close();
CONFIG.cerita.forEach(([y, t, d]) => $("#story").insertAdjacentHTML("beforeend", `<li><small>${y}</small><h3>${t}</h3><p>${d}</p></li>`));

// Countdown
function tick() {
  const s = Math.max(0, Math.floor((date - Date.now()) / 1000));
  $("#countdown").innerHTML = [["Hari", s / 86400], ["Jam", s / 3600 % 24], ["Menit", s / 60 % 60], ["Detik", s % 60]].map(([l, v]) => `<div><b>${Math.floor(v)}</b>${l}</div>`).join("");
}
tick(); setInterval(tick, 1000);

// Musik: music.mp3, atau denting lembut bila file tidak ada
const song = $("#song"); let playing = false, ctx, timer, step = 0;
function chime() {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.frequency.value = [262, 330, 392, 523, 392, 330][step++ % 6];
  g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.001, t + 1.6);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(t + 1.6);
}
function setMusic(on) {
  playing = on; $("#music").classList.toggle("on", on); clearInterval(timer);
  if (!on) return song.pause();
  song.play().catch(() => {
    if (!playing) return;
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
    clearInterval(timer); timer = setInterval(chime, 600);
  });
}
$("#music").onclick = () => setMusic(!playing);
$("#open").onclick = () => { $("#cover").classList.add("open"); document.body.classList.remove("locked"); scrollTo(0, 0); setMusic(true); };

// Animasi scroll, parallax, kelopak
const io = new IntersectionObserver(list => list.forEach(e => e.isIntersecting && e.target.classList.add("in")), { threshold: .08 });
$$(".rv").forEach(el => io.observe(el));
if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
  addEventListener("scroll", () => $(".parallax").style.transform = `translateY(${Math.min(scrollY * .12, 50)}px)`, { passive: true });
for (let i = 0; i < 14; i++) {
  const p = document.createElement("i"); p.className = "petal";
  p.style.cssText = `left:${Math.random() * 100}vw;animation-duration:${9 + Math.random() * 9}s;animation-delay:-${Math.random() * 18}s`;
  document.body.append(p);
}

// Ucapan
function addWish(w) {
  const li = document.createElement("li"), b = document.createElement("b"), p = document.createElement("p");
  b.textContent = w.nama; p.textContent = w.pesan; li.append(b, p); $("#wishes").prepend(li);
}
const local = () => { try { return JSON.parse(localStorage.getItem("wishes")) || []; } catch { return []; } };
if (CONFIG.scriptURL) fetch(CONFIG.scriptURL).then(r => r.json()).then(d => d.forEach(addWish)).catch(() => $("#wish output").textContent = "Ucapan belum bisa dimuat.");
else local().forEach(addWish);

// Simpan ke Google Sheets
async function save(data) {
  const r = await fetch(CONFIG.scriptURL, { method: "POST", body: new URLSearchParams(data) });
  if (!(await r.json()).ok) throw new Error("gagal");
}
function handle(form, type, before) {
  form.onsubmit = async e => {
    e.preventDefault();
    const data = { ...Object.fromEntries(new FormData(form)), type }, out = form.querySelector("output"), btn = form.querySelector("button");
    before?.(data); // WhatsApp dibuka langsung agar tidak diblokir browser
    btn.disabled = true; out.textContent = "Mengirim…";
    try {
      if (CONFIG.scriptURL) await save(data);
      else if (type === "wish") { try { localStorage.setItem("wishes", JSON.stringify([...local(), data])); } catch {} }
      if (type === "wish") { addWish(data); form.reset(); }
      out.textContent = CONFIG.scriptURL ? "Terkirim, terima kasih." : "Mode contoh: Google Sheets belum dihubungkan.";
    } catch { out.textContent = "Belum tersimpan. Silakan coba lagi."; }
    btn.disabled = false;
  };
}
handle($("#rsvp"), "rsvp", d => open(wa(`Halo, saya ${d.nama}. Konfirmasi: ${d.status}, jumlah tamu ${d.jumlah}.`), "_blank"));
handle($("#wish"), "wish");

$("#copy").onclick = async () => {
  try { await navigator.clipboard.writeText(CONFIG.rekening); $("#copy").textContent = "Tersalin ✓"; }
  catch { prompt("Salin nomor rekening:", CONFIG.rekening); }
};
