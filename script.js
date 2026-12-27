import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getDatabase, ref, set, get, onValue, off } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
import { COUNTRIES, EDUCATIONS, JOBS, BUSINESSES, STOCKS, CARS, HOUSES } from "./data.js";

const firebaseConfig = {
  apiKey: "AIzaSyDmwuQ1q0uYB7C9mhUXuamzEKoa4HerTyc",
  authDomain: "earnrise-b2029.firebaseapp.com",
  databaseURL: "https://earnrise-b2029-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "earnrise-b2029",
  storageBucket: "earnrise-b2029.firebasestorage.app",
  messagingSenderId: "634796543502",
  appId: "1:634796543502:web:a10fb54c98c97bc90b765f",
  measurementId: "G-Z58QJMZD28"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);
const provider = new GoogleAuthProvider();
const $ = (id) => document.getElementById(id);

const PARTNERS = [
  { id: "elina", name: "Elina", avatar: "👩🏻", bio: "Mimar • Sanat & Seyahat" },
  { id: "defne", name: "Defne", avatar: "👩🏽", bio: "Finans Uzmanı • Kahve Tutkunu" },
  { id: "zeynep", name: "Zeynep", avatar: "👩🏼", bio: "Doktor • Doğa & Kamp" }
];

const RINGS = [
  { id: "silver", name: "Gümüş Tektaş Yüzük", price: 18000, romance: 18, trust: 15 },
  { id: "gold", name: "Altın Baget Yüzük", price: 45000, romance: 30, trust: 25 },
  { id: "diamond", name: "Pırlanta Solitaire", price: 120000, romance: 48, trust: 40 }
];

const GIFTS = [
  { id: "flowers", name: "Özel Buket & Çikolata", price: 3500, romance: 10, trust: 8 },
  { id: "perfume", name: "Lüks Parfüm Seti", price: 12000, romance: 18, trust: 14 },
  { id: "watch", name: "Klasik Kol Saati", price: 32000, romance: 25, trust: 24 }
];

const TRIPS = [
  { id: "cappadocia", name: "Kapadokya Balon Tatili", price: 28000, romance: 22, trust: 22 },
  { id: "bodrum", name: "Bodrum Sahil Kaçamağı", price: 65000, romance: 32, trust: 30 },
  { id: "maldives", name: "Maldivler Balayı Rüyası", price: 180000, romance: 45, trust: 40 }
];

let currentUser = null;
let currentRoomRef = null;
let diceRoomRef = null;
let diceMode = "ai";
let cafeGame = "single_dice";
let ouChoice = "under";
let marketCountdown = 10;
let pendingLoanAmount = 0;

const state = {
  cash: 1000,
  debt: 0,
  loanEndTime: 0,
  jailEndTime: 0,
  workReadyAt: 0,
  activeRoom: null,
  playerName: "",
  country: COUNTRIES.find((c) => c.name === "Türkiye") || COUNTRIES[0],
  branches: {},
  educations: [],
  activeEdu: null,
  jobId: null,
  businesses: {},
  stocks: {},
  cars: {},
  houses: {},
  partnerId: null,
  ringId: null,
  romance: 0,
  trust: 0,
  giftsSent: 0,
  tripsDone: 0,
  married: false,
  marriageCount: 0,
  children: 0,
  soloPot: 0,
  feed: []
};

const liveStocks = STOCKS.map((s) => ({ ...s }));
const liveCars = CARS.map((c) => ({ ...c, price: c.basePrice }));
const liveHouses = HOUSES.map((h) => ({ ...h, price: h.basePrice }));

const fmt = (n) => Math.floor(n).toLocaleString("tr-TR") + " TL";
const fmtTime = (sec) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")}`;
const isJailed = () => Date.now() < state.jailEndTime;
const rollDie = () => 1 + Math.floor(Math.random() * 6);

function pushFeed(text) {
  const time = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  state.feed = [`• [${time}] ${text}`, ...state.feed].slice(0, 6);
}

function getCurrentJob() { return JOBS.find((j) => j.id === state.jobId) || null; }
function getLoanLimit() { const job = getCurrentJob(); return job ? job.loanLimit : 50000; }
function getPartner() { return PARTNERS.find((p) => p.id === state.partnerId) || null; }

function toast(msg, isErr = false) {
  $("toast-msg").textContent = msg;
  $("toast-msg").style.color = isErr ? "#fb7185" : "#10b981";
}

function calcPassive() {
  let total = 0;
  BUSINESSES.forEach((b) => { total += (state.businesses[b.id] || 0) * b.income; });
  COUNTRIES.forEach((c) => { total += (state.branches[c.name] || 0) * c.branchIncome; });
  return total;
}

function getRankTitle() {
  const net = state.cash + calcPassive() * 120;
  if (net >= 10000000) return "Küresel Holding";
  if (net >= 1500000) return "Sanayici";
  if (net >= 250000) return "Girişimci";
  return "Girişimci Adayı";
}

function updateLoanSliderLimits() {
  const limit = getLoanLimit();
  const slider = $("loan-slider");
  slider.max = String(limit);
  if (Number(slider.value) > limit) slider.value = String(limit);
  $("loan-max-label").textContent = fmt(limit);
  $("loan-limit-info").textContent = `Maks. limit (mesleğine göre): ${fmt(limit)}`;
  $("loan-slider-value").textContent = fmt(Number(slider.value));
}

function updateRomanceUI() {
  const partner = getPartner();
  $("rel-player-name").textContent = state.playerName || "Sen";
  $("partner-name").textContent = partner ? partner.name : "Aday Yok";
  $("partner-avatar").textContent = partner ? partner.avatar : "🤍";

  let stage = "Aşama 1/4 • Tanışma";
  let heart = "✨";
  if (state.married) { stage = "Aşama 4/4 • Evli Aile"; heart = "💍❤️"; }
  else if (state.ringId) { stage = "Aşama 3/4 • Nişanlı"; heart = "💎💕"; }
  else if (partner) { stage = "Aşama 2/4 • Flört & Tatil"; heart = "💗"; }

  $("rel-stage-badge").textContent = stage;
  $("rel-heart-bridge").textContent = heart;
  $("bar-romance").style.width = `${Math.min(100, state.romance)}%`;
  $("bar-trust").style.width = `${Math.min(100, state.trust)}%`;
  $("val-romance").textContent = `${state.romance}%`;
  $("val-trust").textContent = `${state.trust}%`;

  const ring = RINGS.find((r) => r.id === state.ringId);
  $("family-status").textContent =
    `Durum: ${state.married ? `Evli (${partner?.name || "Partner"})` : partner ? `${partner.name} ile Flört` : "Bekâr"} • Yüzük: ${ring ? ring.name : "Yok"} • Çocuk: ${state.children}`;

  $("summary-rel").textContent = state.married ? `Evli (${state.children} çocuk)` : ring ? "Nişanlı" : partner ? "Flört" : "Bekâr";
  $("btn-divorce").classList.toggle("hidden", !state.married && !partner);
  $("btn-child").classList.toggle("hidden", !state.married);
}

function updateUI() {
  $("stat-cash").textContent = fmt(state.cash);
  $("stat-debt").textContent = fmt(state.debt);
  $("stat-passive").textContent = fmt(calcPassive());
  $("display-country").textContent = `🌍 ${state.country.name}`;
  $("display-rank").textContent = getRankTitle();
  $("header-avatar").textContent = (state.playerName || "ER").slice(0, 2).toUpperCase();
  $("btn-pay-debt").classList.toggle("hidden", state.debt <= 0);
  if (state.debt <= 0) $("stat-timer").textContent = "--:--";

  const job = getCurrentJob();
  const pay = Math.floor((job ? job.pay : 250) * state.country.multiplier);
  const cd = job ? job.cooldown : 5;
  $("current-job-text").textContent = `Aktif iş: ${job ? job.name : "Başlangıç"} • Bekleme: ${cd} sn`;

  const workLeft = Math.max(0, Math.ceil((state.workReadyAt - Date.now()) / 1000));
  if (isJailed()) {
    $("btn-work").disabled = true; $("btn-work").textContent = "🔒 Hapisteyken çalışamazsın";
  } else if (workLeft > 0) {
    $("btn-work").disabled = true; $("btn-work").textContent = `⏳ Bekle (${workLeft} sn)`;
  } else {
    $("btn-work").disabled = false; $("btn-work").textContent = `💼 Çalış (+${fmt(pay)})`;
  }

  $("jail-banner").classList.toggle("hidden", !isJailed());
  const gold = liveStocks.find((s) => s.id === "GOLD");
  const btc = liveStocks.find((s) => s.id === "BTC");
  $("summary-market").textContent = `Altın: ${fmt(gold.price)} • BTC: ${fmt(btc.price)}`;
  $("summary-job").textContent = job ? job.name : "Başlangıç";

  if (state.activeEdu) {
    const edu = EDUCATIONS.find((x) => x.id === state.activeEdu.id);
    const left = Math.max(0, Math.ceil((state.activeEdu.endTime - Date.now()) / 1000));
    $("summary-edu").textContent = `${edu.name} (${fmtTime(left)})`;
  } else {
    $("summary-edu").textContent = state.educations.length ? `${state.educations.length} Diploma` : "Diploma yok";
  }

  if (!state.activeRoom) {
    const bizCount = Object.values(state.businesses).reduce((a, b) => a + b, 0);
    const branchCount = Object.values(state.branches).reduce((a, b) => a + b, 0);
    $("room-players").innerHTML = `<strong>👤 Profil Özeti</strong><br>${state.playerName} • ${state.country.name} • ${bizCount} İşletme • ${branchCount} Bayi`;
  }

  $("bank-debt-detail").textContent = state.debt > 0
    ? `Kalan Borç: ${fmt(state.debt)} • Kalan Süre: ${fmtTime(Math.max(0, Math.ceil((state.loanEndTime - Date.now()) / 1000)))}`
    : "Aktif borcun yok.";

  $("activity-feed").innerHTML = state.feed.length ? state.feed.join("<br>") : "Henüz kayıt yok.";
  updateRomanceUI();
}

async function syncRoom() {
  if (state.activeRoom && currentUser) {
    await set(ref(db, `odalar/${state.activeRoom}/oyuncular/${currentUser.uid}`), {
      name: state.playerName, para: Math.floor(state.cash)
    });
  }
}

function renderRomanceLists() {
  $("partner-list").innerHTML = PARTNERS.map((p) => {
    const active = state.partnerId === p.id;
    return `<div class="item-row">
      <div><strong>${p.avatar} ${p.name}</strong><div class="meta">${p.bio}</div></div>
      <button class="btn small ${active ? "primary" : "secondary"}" data-partner="${p.id}" ${state.married ? "disabled" : ""}>${active ? "Seçili" : "Tanış"}</button>
    </div>`;
  }).join("");

  $("ring-list").innerHTML = RINGS.map((r) => {
    const owned = state.ringId === r.id;
    return `<div class="item-row">
      <div><strong>💍 ${r.name}</strong><div class="meta">+${r.romance}% Romantizm • +${r.trust}% Güven</div></div>
      <button class="btn small ${owned ? "primary" : "accent"}" data-ring="${r.id}" ${owned || !state.partnerId ? "disabled" : ""}>${owned ? "Alındı" : fmt(r.price)}</button>
    </div>`;
  }).join("");

  $("gift-list").innerHTML = GIFTS.map((g) => `<div class="item-row">
    <div><strong>🎁 ${g.name}</strong><div class="meta">+${g.romance}% Romantizm • +${g.trust}% Güven</div></div>
    <button class="btn small secondary" data-gift="${g.id}" ${!state.partnerId ? "disabled" : ""}>${fmt(g.price)}</button>
  </div>`).join("");

  $("trip-list").innerHTML = TRIPS.map((t) => `<div class="item-row">
    <div><strong>✈️ ${t.name}</strong><div class="meta">+${t.romance}% Romantizm • +${t.trust}% Güven</div></div>
    <button class="btn small primary" data-trip="${t.id}" ${!state.partnerId ? "disabled" : ""}>${fmt(t.price)}</button>
  </div>`).join("");
}

function renderCareer() {
  $("edu-list").innerHTML = EDUCATIONS.map((e) => {
    const owned = state.educations.includes(e.id);
    const studying = state.activeEdu && state.activeEdu.id === e.id;
    return `<div class="item-row">
      <div><strong>${e.name}</strong><div class="meta">${e.desc} • Süre: ${e.minutes} dk</div></div>
      <button class="btn small ${owned ? "primary" : "secondary"}" data-edu="${e.id}" ${(owned || !!state.activeEdu) ? "disabled" : ""}>${owned ? "Mezun" : studying ? "Okuyor..." : fmt(e.cost)}</button>
    </div>`;
  }).join("");

  $("job-list").innerHTML = JOBS.map((j) => {
    const locked = j.reqEdu && !state.educations.includes(j.reqEdu);
    const active = state.jobId === j.id;
    return `<div class="item-row">
      <div><strong>${j.name}</strong><div class="meta">Maaş: ${fmt(j.pay)} • ${j.cooldown} sn • Limit: ${fmt(j.loanLimit)}${locked ? " (Diploma Gerekli)" : ""}</div></div>
      <button class="btn small ${active ? "primary" : "secondary"}" data-job="${j.id}" ${locked ? "disabled" : ""}>${active ? "Seçili" : "İşe Gir"}</button>
    </div>`;
  }).join("");

  $("biz-list").innerHTML = BUSINESSES.map((b) => {
    const locked = b.reqEdu && !state.educations.includes(b.reqEdu);
    const count = state.businesses[b.id] || 0;
    return `<div class="item-row">
      <div><strong>${b.name} (${count})</strong><div class="meta">+${fmt(b.income)}/sn${locked ? " (Diploma Gerekli)" : ""}</div></div>
      <button class="btn small secondary" data-biz="${b.id}" ${locked ? "disabled" : ""}>${fmt(b.cost)}</button>
    </div>`;
  }).join("");
}

function renderCountries(filter = "") {
  const f = filter.toLowerCase();
  $("country-list").innerHTML = COUNTRIES.filter((c) => c.name.toLowerCase().includes(f)).map((c) => {
    const here = state.country.name === c.name;
    const br = state.branches[c.name] || 0;
    return `<div class="item-row">
      <div><strong>${c.name}</strong> (Bayi: ${br})<div class="meta">Uçuş: ${fmt(c.travelCost)} | Bayi: ${fmt(c.branchCost)} (+${fmt(c.branchIncome)}/sn)</div></div>
      <div class="row-actions">
        <button class="btn small ${here ? "primary" : "secondary"}" data-go="${c.id}" ${here ? "disabled" : ""}>${here ? "Burada" : "Git"}</button>
        <button class="btn small accent" data-branch="${c.id}">Bayi Aç</button>
      </div>
    </div>`;
  }).join("");
}

function renderMarket() {
  const makeRow = (s) => `<div class="item-row">
    <div><strong>${s.name}</strong> (${state.stocks[s.id] || 0})<div class="meta">Fiyat: ${fmt(s.price)}</div></div>
    <div class="row-actions">
      <button class="btn small primary" data-sbuy="${s.id}">Al</button>
      <button class="btn small danger" data-ssell="${s.id}">Sat</button>
    </div>
  </div>`;
  $("stock-list").innerHTML = liveStocks.filter((s) => s.type === "stock").map(makeRow).join("");
  $("crypto-list").innerHTML = liveStocks.filter((s) => s.type === "crypto").map(makeRow).join("");
}

function renderAssets() {
  $("car-list").innerHTML = liveCars.map((c) => `<div class="item-row">
    <div><strong>${c.name}</strong> (${state.cars[c.id] || 0})<div class="meta">Piyasa: ${fmt(c.price)}</div></div>
    <div class="row-actions">
      <button class="btn small primary" data-cbuy="${c.id}">Al</button>
      <button class="btn small danger" data-csell="${c.id}">Sat</button>
    </div>
  </div>`).join("");
  $("house-list").innerHTML = liveHouses.map((h) => `<div class="item-row">
    <div><strong>${h.name}</strong> (${state.houses[h.id] || 0})<div class="meta">Piyasa: ${fmt(h.price)}</div></div>
    <div class="row-actions">
      <button class="btn small primary" data-hbuy="${h.id}">Al</button>
      <button class="btn small danger" data-hsell="${h.id}">Sat</button>
    </div>
  </div>`).join("");
}

// Sekmeler
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach((c) => c.classList.add("hidden"));
    btn.classList.add("active");
    $(btn.dataset.tab).classList.remove("hidden");
  });
});

document.querySelectorAll(".sub-tab-btn").forEach((btn) => {
  if (!btn.dataset.sub) return;
  btn.addEventListener("click", () => {
    const g = btn.dataset.group;
    document.querySelectorAll(`.sub-tab-btn[data-group="${g}"]`).forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(`.sub-content[data-group="${g}"]`).forEach((c) => c.classList.add("hidden"));
    btn.classList.add("active");
    $(btn.dataset.sub).classList.remove("hidden");
  });
});

// İlişki & Aile olayları
$("partner-list").addEventListener("click", (e) => {
  const id = e.target.dataset.partner;
  if (!id || state.married) return;
  const p = PARTNERS.find((x) => x.id === id);
  state.partnerId = id;
  state.romance = Math.max(state.romance, 15);
  state.trust = Math.max(state.trust, 12);
  pushFeed(`${p.name} ile tanıştın.`);
  $("family-msg").textContent = `${p.name} ile flört aşamasına geçtin!`;
  renderRomanceLists(); updateUI();
});

$("ring-list").addEventListener("click", (e) => {
  const id = e.target.dataset.ring;
  if (!id || !state.partnerId) return;
  const r = RINGS.find((x) => x.id === id);
  if (state.cash < r.price) return ($("family-msg").textContent = "Yüzük için yeterli nakitin yok!");
  state.cash -= r.price;
  state.ringId = id;
  state.romance = Math.min(100, state.romance + r.romance);
  state.trust = Math.min(100, state.trust + r.trust);
  pushFeed(`${r.name} aldın ve nişanlandın.`);
  $("family-msg").textContent = `Harika! ${r.name} alındı, artık düğün yapabilirsin.`;
  renderRomanceLists(); updateUI(); syncRoom();
});

$("gift-list").addEventListener("click", (e) => {
  const id = e.target.dataset.gift;
  if (!id || !state.partnerId) return;
  const g = GIFTS.find((x) => x.id === id);
  if (state.cash < g.price) return ($("family-msg").textContent = "Hediye için yeterli nakitin yok!");
  state.cash -= g.price;
  state.giftsSent++;
  state.romance = Math.min(100, state.romance + g.romance);
  state.trust = Math.min(100, state.trust + g.trust);
  pushFeed(`${g.name} hediye ettin.`);
  $("family-msg").textContent = `${g.name} gönderildi! Romantizm arttı.`;
  updateUI(); syncRoom();
});

$("trip-list").addEventListener("click", (e) => {
  const id = e.target.dataset.trip;
  if (!id || !state.partnerId) return;
  const t = TRIPS.find((x) => x.id === id);
  if (state.cash < t.price) return ($("family-msg").textContent = "Tatil için yeterli nakitin yok!");
  state.cash -= t.price;
  state.tripsDone++;
  state.romance = Math.min(100, state.romance + t.romance);
  state.trust = Math.min(100, state.trust + t.trust);
  pushFeed(`${t.name} tatiline çıktınız.`);
  $("family-msg").textContent = `${t.name} unutulmaz geçti!`;
  updateUI(); syncRoom();
});

function marry(giftAmount, label) {
  if (state.married) return ($("family-msg").textContent = "Zaten evlisin!");
  if (!state.partnerId) return ($("family-msg").textContent = "Önce bir partnerle tanış!");
  if (!state.ringId) return ($("family-msg").textContent = "Düğünden önce mutlaka bir yüzük almalısın!");
  state.married = true;
  state.marriageCount++;
  const bonus = state.marriageCount === 1 ? giftAmount + Math.floor(state.trust * 100) : 0;
  state.cash += bonus;
  pushFeed(`${label} gerçekleşti! Takılar: +${fmt(bonus)}`);
  $("family-msg").textContent = `Tebrikler! ${label} tamamlandı. Takılar: +${fmt(bonus)}`;
  renderRomanceLists(); updateUI(); syncRoom();
}
$("btn-marry-simple").addEventListener("click", () => marry(10000, "Nikah"));
$("btn-marry-garden").addEventListener("click", () => marry(25000, "Kır Düğünü"));
$("btn-child").addEventListener("click", () => {
  if (state.cash < 5000) return ($("family-msg").textContent = "5.000 TL gerekli!");
  state.cash -= 5000; state.children++;
  pushFeed("Ailenize yeni bir bebek katıldı.");
  $("family-msg").textContent = "Tebrikler, çocuk sahibi oldunuz!";
  updateUI(); syncRoom();
});
$("btn-divorce").addEventListener("click", () => {
  state.married = false; state.partnerId = null; state.ringId = null; state.romance = 0; state.trust = 0;
  pushFeed("İlişki sona erdi.");
  $("family-msg").textContent = "İlişki sonlandırıldı.";
  renderRomanceLists(); updateUI();
});

// İş, eğitim, işletme, ülke, borsa, galeri, banka
$("country-search").addEventListener("input", (e) => renderCountries(e.target.value));
$("btn-work").addEventListener("click", () => {
  if (isJailed() || Date.now() < state.workReadyAt) return;
  const job = getCurrentJob();
  const pay = Math.floor((job ? job.pay : 250) * state.country.multiplier);
  state.cash += pay; state.workReadyAt = Date.now() + (job ? job.cooldown : 5) * 1000;
  updateUI(); syncRoom();
});
$("edu-list").addEventListener("click", (e) => {
  const id = e.target.dataset.edu;
  if (!id || isJailed() || state.activeEdu) return;
  const edu = EDUCATIONS.find((x) => x.id === id);
  if (state.cash < edu.cost) return toast("Yeterli paran yok!", true);
  state.cash -= edu.cost; state.activeEdu = { id: edu.id, endTime: Date.now() + edu.minutes * 60 * 1000 };
  pushFeed(`${edu.name} eğitimine başladın.`);
  renderCareer(); updateUI(); syncRoom();
});
$("job-list").addEventListener("click", (e) => {
  const id = e.target.dataset.job; if (!id) return;
  state.jobId = id; updateLoanSliderLimits(); renderCareer(); updateUI();
});
$("biz-list").addEventListener("click", (e) => {
  const id = e.target.dataset.biz; if (!id || isJailed()) return;
  const b = BUSINESSES.find((x) => x.id === id);
  if (state.cash < b.cost) return toast("Yeterli sermayen yok!", true);
  state.cash -= b.cost; state.businesses[id] = (state.businesses[id] || 0) + 1;
  pushFeed(`${b.name} yatırımı yaptın.`);
  renderCareer(); updateUI(); syncRoom();
});
$("country-list").addEventListener("click", (e) => {
  if (isJailed()) return;
  if (e.target.dataset.go !== undefined) {
    const c = COUNTRIES[Number(e.target.dataset.go)];
    if (state.cash < c.travelCost) return toast("Uçuş paran yetmiyor!", true);
    state.cash -= c.travelCost; state.country = c; renderCountries($("country-search").value); updateUI(); syncRoom();
  }
  if (e.target.dataset.branch !== undefined) {
    const c = COUNTRIES[Number(e.target.dataset.branch)];
    if (state.cash < c.branchCost) return toast("Bayi paran yetmiyor!", true);
    state.cash -= c.branchCost; state.branches[c.name] = (state.branches[c.name] || 0) + 1; renderCountries($("country-search").value); updateUI(); syncRoom();
  }
});
function handleMarketClick(e) {
  if (e.target.dataset.sbuy) {
    const s = liveStocks.find((x) => x.id === e.target.dataset.sbuy);
    if (state.cash < s.price) return toast("Yeterli nakitin yok!", true);
    state.cash -= s.price; state.stocks[s.id] = (state.stocks[s.id] || 0) + 1; renderMarket(); updateUI(); syncRoom();
  }
  if (e.target.dataset.ssell) {
    const s = liveStocks.find((x) => x.id === e.target.dataset.ssell);
    if (!state.stocks[s.id]) return;
    state.stocks[s.id]--; state.cash += s.price; renderMarket(); updateUI(); syncRoom();
  }
}
$("stock-list").addEventListener("click", handleMarketClick);
$("crypto-list").addEventListener("click", handleMarketClick);
$("car-list").addEventListener("click", (e) => {
  if (e.target.dataset.cbuy) { const c = liveCars.find((x) => x.id === e.target.dataset.cbuy); if (state.cash < c.price) return toast("Yeterli nakitin yok!", true); state.cash -= c.price; state.cars[c.id] = (state.cars[c.id] || 0) + 1; renderAssets(); updateUI(); syncRoom(); }
  if (e.target.dataset.csell) { const c = liveCars.find((x) => x.id === e.target.dataset.csell); if (!state.cars[c.id]) return; state.cars[c.id]--; state.cash += c.price; renderAssets(); updateUI(); syncRoom(); }
});
$("house-list").addEventListener("click", (e) => {
  if (e.target.dataset.hbuy) { const h = liveHouses.find((x) => x.id === e.target.dataset.hbuy); if (state.cash < h.price) return toast("Yeterli nakitin yok!", true); state.cash -= h.price; state.houses[h.id] = (state.houses[h.id] || 0) + 1; renderAssets(); updateUI(); syncRoom(); }
  if (e.target.dataset.hsell) { const h = liveHouses.find((x) => x.id === e.target.dataset.hsell); if (!state.houses[h.id]) return; state.houses[h.id]--; state.cash += h.price; renderAssets(); updateUI(); syncRoom(); }
});

$("loan-slider").addEventListener("input", (e) => { $("loan-slider-value").textContent = fmt(Number(e.target.value)); });
$("btn-request-loan").addEventListener("click", () => {
  if (isJailed()) return ($("bank-msg").textContent = "Hapisteyken kredi çekemezsin!");
  if (state.debt > 0) return ($("bank-msg").textContent = "Önce mevcut borcunu kapat.");
  pendingLoanAmount = Number($("loan-slider").value);
  $("loan-modal-text").textContent = `${fmt(pendingLoanAmount)} kredi çekiyorsun. Süre 5 dakikadır. Onaylıyor musun?`;
  $("loan-modal").classList.remove("hidden");
});
$("btn-loan-cancel").addEventListener("click", () => $("loan-modal").classList.add("hidden"));
$("btn-loan-confirm").addEventListener("click", () => {
  $("loan-modal").classList.add("hidden");
  state.cash += pendingLoanAmount; state.debt = pendingLoanAmount; state.loanEndTime = Date.now() + 5 * 60 * 1000;
  pushFeed(`${fmt(pendingLoanAmount)} kredi çektin.`);
  $("bank-msg").textContent = `${fmt(pendingLoanAmount)} kredi hesabına yatırıldı.`; updateUI(); syncRoom();
});
$("btn-pay-debt").addEventListener("click", () => {
  if (state.cash < state.debt) return ($("bank-msg").textContent = "Yeterli nakitin yok!");
  state.cash -= state.debt; state.debt = 0; state.loanEndTime = 0; $("bank-msg").textContent = "Borcun kapatıldı!"; updateUI(); syncRoom();
});

// Kahvehane
function renderDiceFaces(rowId, faces, rolling = false) {
  $(rowId).innerHTML = faces.map((f) => `<div class="dice-cube ${rolling ? "rolling" : ""}" data-face="${f}"></div>`).join("");
}
function setCafeGame(game) {
  cafeGame = game;
  document.querySelectorAll(".cafe-game-btn").forEach((b) => b.classList.toggle("active", b.dataset.game === game));
  $("ou-choice-box").classList.toggle("hidden", game !== "over_under");
  if (game === "single_dice") { $("cafe-game-desc").textContent = "Tek Zar Düellosu: Büyük atan 2x kazanır."; renderDiceFaces("dice-left-row", [1]); renderDiceFaces("dice-right-row", [1]); }
  else if (game === "double_dice") { $("cafe-game-desc").textContent = "Çift Zar Toplamı: İki zarın toplamı büyük olan 2x kazanır."; renderDiceFaces("dice-left-row", [1, 1]); renderDiceFaces("dice-right-row", [1, 1]); }
  else { $("cafe-game-desc").textContent = "7 Altı / Üstü: Seçimine uyarsa 2x, tam 7 gelirse 3x!"; renderDiceFaces("dice-left-row", [3, 4]); renderDiceFaces("dice-right-row", ["?"]); }
  state.soloPot = 0; $("table-msg").textContent = "";
  if (state.activeRoom && diceMode === "pvp") listenDiceRoom(state.activeRoom);
}
document.querySelectorAll(".cafe-game-btn").forEach((btn) => btn.addEventListener("click", () => setCafeGame(btn.dataset.game)));
document.querySelectorAll("#ou-choice-box .sub-tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => { ouChoice = btn.dataset.ou; document.querySelectorAll("#ou-choice-box .sub-tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.ou === ouChoice)); });
});
function setDiceMode(mode) {
  diceMode = mode; $("btn-mode-ai").classList.toggle("active", mode === "ai"); $("btn-mode-pvp").classList.toggle("active", mode === "pvp");
  $("dice-left-label").textContent = "Sen";
  $("dice-right-label").textContent = mode === "ai" ? (cafeGame === "over_under" ? "Hedef" : "Kahveci") : "Gizli Masa";
  if (mode === "pvp" && state.activeRoom) listenDiceRoom(state.activeRoom);
}
$("btn-mode-ai").addEventListener("click", () => setDiceMode("ai"));
$("btn-mode-pvp").addEventListener("click", () => setDiceMode("pvp"));
document.querySelectorAll(".bet-preset").forEach((btn) => btn.addEventListener("click", () => { $("bet-amount").value = btn.dataset.bet; }));

function listenDiceRoom(code) {
  if (diceRoomRef) off(diceRoomRef);
  diceRoomRef = ref(db, `odalar/${code}/kahvehane/${cafeGame}`);
  onValue(diceRoomRef, (snap) => {
    if (diceMode !== "pvp") return;
    const data = snap.val();
    if (!data) return ($("dice-status").textContent = "Gizli masa boş. İlk bahsi sen yatır!");
    const entries = Object.entries(data);
    const allRolled = entries.length >= 2 && entries.every(([, p]) => Array.isArray(p.rolls) && p.rolls.length > 0);
    if (!allRolled) {
      $("dice-status").innerHTML = entries.map(([uid], i) => uid === currentUser?.uid ? "Sen • Hazır" : `Oyuncu #${i + 1} • Gizli Masa`).join("<br>");
      renderDiceFaces("dice-right-row", cafeGame === "double_dice" ? ["?", "?"] : ["?"]);
    } else {
      $("dice-status").innerHTML = entries.map(([uid, p], i) => `${uid === currentUser?.uid ? "Sen" : `Oyuncu #${i + 1}`}: [${p.rolls.join("+")}] = ${p.rolls.reduce((a, b) => a + b, 0)}`).join("<br>");
    }
  });
}

$("btn-dice-join").addEventListener("click", async () => {
  if (isJailed()) return ($("table-msg").textContent = "Hapisteyken kahvehaneye giremezsin!");
  const bet = Math.floor(Number($("bet-amount").value));
  if (!bet || bet <= 0 || state.cash < bet) return ($("table-msg").textContent = "Geçerli bahis gir.");
  if (diceMode === "ai" || !state.activeRoom) {
    if (state.soloPot > 0) return ($("table-msg").textContent = "Zaten bahis yatırdın.");
    state.cash -= bet; state.soloPot = bet; $("dice-status").textContent = `Bahis yatırıldı: ${fmt(bet)}. Zar at!`; updateUI(); syncRoom();
  } else {
    state.cash -= bet;
    await set(ref(db, `odalar/${state.activeRoom}/kahvehane/${cafeGame}/${currentUser.uid}`), { bet, choice: ouChoice, rolls: [] });
    $("table-msg").textContent = "Gizli masaya oturdun."; updateUI(); syncRoom();
  }
});

$("btn-dice-roll").addEventListener("click", async () => {
  if (isJailed()) return ($("table-msg").textContent = "Hapisteyken zar atamazsın!");
  if (diceMode === "ai" || !state.activeRoom) {
    if (state.soloPot <= 0) return ($("table-msg").textContent = "Önce bahis yatır!");
    const bet = state.soloPot; state.soloPot = 0;
    const count = cafeGame === "double_dice" ? 2 : 1;
    const myRolls = Array.from({ length: count }, rollDie);
    const aiRolls = cafeGame === "over_under" ? [] : Array.from({ length: count }, rollDie);
    renderDiceFaces("dice-left-row", myRolls, true);
    renderDiceFaces("dice-right-row", cafeGame === "over_under" ? ["?"] : aiRolls, true);
    setTimeout(() => {
      renderDiceFaces("dice-left-row", myRolls, false);
      renderDiceFaces("dice-right-row", cafeGame === "over_under" ? [7] : aiRolls, false);
    }, 350);
    if (cafeGame === "over_under") {
      const d1 = rollDie(), d2 = rollDie(), sum = d1 + d2;
      renderDiceFaces("dice-left-row", [d1, d2], false);
      if (sum === 7) { state.cash += bet * 3; $("dice-status").textContent = `Toplam 7! +${fmt(bet * 3)}`; }
      else if ((ouChoice === "under" && sum < 7) || (ouChoice === "over" && sum > 7)) { state.cash += bet * 2; $("dice-status").textContent = `Toplam ${sum}! +${fmt(bet * 2)}`; }
      else $("dice-status").textContent = `Toplam ${sum}. Kaybettin (-${fmt(bet)}).`;
    } else {
      const mySum = myRolls.reduce((a, b) => a + b, 0), aiSum = aiRolls.reduce((a, b) => a + b, 0);
      if (mySum > aiSum) { state.cash += bet * 2; $("dice-status").textContent = `Sen ${mySum} | Kahveci ${aiSum} — Kazandın! +${fmt(bet * 2)}`; }
      else if (mySum < aiSum) $("dice-status").textContent = `Sen ${mySum} | Kahveci ${aiSum} — Kaybettin.`;
      else { state.cash += bet; $("dice-status").textContent = `Berabere! İade.`; }
    }
    updateUI(); syncRoom();
  } else {
    const myRef = ref(db, `odalar/${state.activeRoom}/kahvehane/${cafeGame}/${currentUser.uid}`);
    const snap = await get(myRef); if (!snap.exists()) return ($("table-msg").textContent = "Önce bahis yatır!");
    const myData = snap.val(); if (myData.rolls?.length) return ($("table-msg").textContent = "Zaten zar attın.");
    const rolls = Array.from({ length: cafeGame === "double_dice" ? 2 : 1 }, rollDie);
    renderDiceFaces("dice-left-row", rolls, false);
    await set(myRef, { ...myData, rolls });
    $("table-msg").textContent = "Zar atıldı, diğer oyuncu bekleniyor...";
  }
});

// Döngü
setInterval(() => {
  const now = Date.now();
  const passive = calcPassive();
  if (passive > 0 && !isJailed()) state.cash += passive;
  if (state.activeEdu && now >= state.activeEdu.endTime) {
    const edu = EDUCATIONS.find((x) => x.id === state.activeEdu.id);
    state.educations.push(edu.id); state.activeEdu = null;
    pushFeed(`${edu.name} bölümünden mezun oldun.`); renderCareer();
  }
  if (state.debt > 0 && state.loanEndTime > 0) {
    const left = Math.max(0, Math.ceil((state.loanEndTime - now) / 1000));
    $("stat-timer").textContent = fmtTime(left);
    if (left === 0) {
      if (state.cash >= state.debt) state.cash -= state.debt;
      else { const d = state.debt; state.cash = 0; state.jailEndTime = now + (d <= 100000 ? 20 : d <= 500000 ? 50 : 60) * 60000; }
      state.debt = 0; state.loanEndTime = 0;
    }
  }
  if (isJailed()) $("jail-timer").textContent = fmtTime(Math.max(0, Math.ceil((state.jailEndTime - now) / 1000)));
  marketCountdown--;
  if (marketCountdown <= 0) {
    marketCountdown = 10;
    liveStocks.forEach((s) => { s.price = Math.max(1, Math.floor(s.price * (0.9 + Math.random() * 0.22))); });
    liveCars.forEach((c) => { c.price = Math.max(40000, Math.floor(c.basePrice * (0.85 + Math.random() * 0.35))); });
    liveHouses.forEach((h) => { h.price = Math.max(120000, Math.floor(h.basePrice * (0.88 + Math.random() * 0.3))); });
    renderMarket(); renderAssets();
  }
  $("market-tick").textContent = marketCountdown;
  updateUI();
}, 1000);

// Auth & Oda
onAuthStateChanged(auth, (user) => {
  currentUser = user;
  $("auth-section").classList.toggle("hidden", !!user);
  $("menu-section").classList.toggle("hidden", !user);
  if (user) {
    $("user-display").textContent = user.displayName || user.email;
    if (!$("player-name").value) $("player-name").value = (user.displayName || "Oyuncu").slice(0, 16);
  }
});
$("btn-google-login").addEventListener("click", async () => { try { await signInWithPopup(auth, provider); } catch (e) { $("error-msg").textContent = e.message; } });
$("btn-logout").addEventListener("click", () => signOut(auth));

function openGame(name, roomCode = null) {
  state.playerName = name; state.activeRoom = roomCode;
  $("lobby-screen").classList.add("hidden"); $("game-screen").classList.remove("hidden");
  $("welcome-text").textContent = name;
  $("display-room").classList.toggle("hidden", !roomCode);
  if (roomCode) $("display-room").textContent = `Oda: ${roomCode}`;
  $("dice-mode-select").classList.toggle("hidden", !roomCode);
  setCafeGame(cafeGame); setDiceMode(roomCode ? "pvp" : "ai");
  updateLoanSliderLimits(); renderRomanceLists(); renderCareer(); renderCountries(); renderMarket(); renderAssets(); updateUI();
}
function listenRoom(code) {
  currentRoomRef = ref(db, `odalar/${code}/oyuncular`);
  onValue(currentRoomRef, (snap) => {
    const data = snap.val(); if (!data) return;
    $("room-players").innerHTML = "<strong>Odadaki Oyuncular:</strong><br>" + Object.values(data).map((p) => `${p.name} (${fmt(p.para)})`).join("<br>");
  });
}
$("btn-single").addEventListener("click", () => { const n = $("player-name").value.trim(); if (!n) return ($("error-msg").textContent = "Ad gir."); openGame(n); });
$("btn-create-room").addEventListener("click", async () => {
  if (!currentUser) return; const n = $("player-name").value.trim(); if (!n) return ($("error-msg").textContent = "Ad gir.");
  const code = Math.random().toString(36).substring(2, 8).toUpperCase();
  await set(ref(db, `odalar/${code}/oyuncular/${currentUser.uid}`), { name: n, para: state.cash });
  openGame(n, code); listenRoom(code);
});
$("btn-join-room").addEventListener("click", async () => {
  if (!currentUser) return; const n = $("player-name").value.trim(); const code = $("room-code-input").value.trim().toUpperCase();
  if (!n || code.length < 4) return ($("error-msg").textContent = "Ad ve oda kodu gir.");
  const snap = await get(ref(db, `odalar/${code}`)); if (!snap.exists()) return ($("error-msg").textContent = "Oda bulunamadı.");
  await set(ref(db, `odalar/${code}/oyuncular/${currentUser.uid}`), { name: n, para: state.cash });
  openGame(n, code); listenRoom(code);
});
$("btn-leave").addEventListener("click", () => {
  if (currentRoomRef) { off(currentRoomRef); currentRoomRef = null; }
  if (diceRoomRef) { off(diceRoomRef); diceRoomRef = null; }
  $("game-screen").classList.add("hidden"); $("lobby-screen").classList.remove("hidden");
});

// Menü kaydırma
(function setupNavScroll() {
  const nav = $("bottom-nav"); if (!nav) return;
  $("nav-prev")?.addEventListener("click", () => { nav.scrollLeft -= 180; });
  $("nav-next")?.addEventListener("click", () => { nav.scrollLeft += 180; });
  nav.addEventListener("wheel", (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); nav.scrollLeft += e.deltaY; } }, { passive: false });
  let isDown = false, startX = 0, scrollStart = 0;
  nav.addEventListener("mousedown", (e) => { isDown = true; nav.classList.add("dragging"); startX = e.pageX - nav.offsetLeft; scrollStart = nav.scrollLeft; });
  window.addEventListener("mouseup", () => { isDown = false; nav.classList.remove("dragging"); });
  nav.addEventListener("mousemove", (e) => { if (!isDown) return; e.preventDefault(); nav.scrollLeft = scrollStart - (e.pageX - nav.offsetLeft - startX) * 1.4; });
})();