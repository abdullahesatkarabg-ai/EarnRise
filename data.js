export const RAW_COUNTRIES = [
  "Afganistan","Almanya","Amerika Birleşik Devletleri","Andorra","Angola","Antigua ve Barbuda","Arjantin","Arnavutluk","Avustralya","Avusturya",
  "Azerbaycan","Bahamalar","Bahreyn","Bangladeş","Barbados","Belçika","Belize","Benin","Beyaz Rusya","Birleşik Arap Emirlikleri",
  "Birleşik Krallık","Bolivya","Bosna-Hersek","Botsvana","Brezilya","Brunei","Bulgaristan","Burkina Faso","Burundi","Butan",
  "Cezayir","Cibuti","Çad","Çekya","Çin","Danimarka","Doğu Timor","Dominik Cumhuriyeti","Dominika","Ekvador",
  "Ekvator Ginesi","El Salvador","Endonezya","Eritre","Ermenistan","Estonya","Esvatini","Etiyopya","Fas","Fiji",
  "Fildişi Sahili","Filipinler","Finlandiya","Fransa","Gabon","Gambiya","Gana","Gine","Gine-Bissau","Grenada",
  "Guatemala","Guyana","Güney Afrika","Güney Kore","Güney Sudan","Gürcistan","Haiti","Hırvatistan","Hindistan","Hollanda",
  "Honduras","Irak","İran","İrlanda","İspanya","İsrail","İsveç","İsviçre","İtalya","İzlanda",
  "Jamaika","Japonya","Kamboçya","Kamerun","Kanada","Karadağ","Katar","Kazakistan","Kenya","Kıbrıs",
  "Kırgızistan","Kiribati","Kolombiya","Komorlar","Kongo","Kongo Demokratik Cumhuriyeti","Kosta Rika","Kuveyt","Kuzey Kore","Kuzey Makedonya",
  "Küba","Laos","Lesotho","Letonya","Liberya","Libya","Liechtenstein","Litvanya","Lübnan","Lüksemburg",
  "Macaristan","Madagaskar","Malavi","Maldivler","Malezya","Mali","Malta","Marshall Adaları","Meksika","Mısır",
  "Mikronezya","Moğolistan","Moldova","Monako","Moritanya","Morityus","Mozambik","Myanmar","Namibya","Nauru",
  "Nepal","Nijer","Nijerya","Nikaragua","Norveç","Orta Afrika Cumhuriyeti","Özbekistan","Pakistan","Palau","Panama",
  "Papua Yeni Gine","Paraguay","Peru","Polonya","Portekiz","Romanya","Ruanda","Rusya","Saint Kitts ve Nevis","Saint Lucia",
  "Saint Vincent ve Grenadinler","Samoa","San Marino","Sao Tome ve Principe","Senegal","Seyşeller","Sırbistan","Sierra Leone","Singapur","Slovakya",
  "Slovenya","Solomon Adaları","Somali","Sri Lanka","Sudan","Surinam","Suriye","Suudi Arabistan","Şili","Tacikistan",
  "Tanzanya","Tayland","Togo","Tonga","Trinidad ve Tobago","Tunus","Tuvalu","Türkiye","Türkmenistan","Uganda",
  "Ukrayna","Umman","Uruguay","Ürdün","Vanuatu","Vatikan","Venezuela","Vietnam","Yemen","Yeni Zelanda",
  "Yeşil Burun Adaları","Yunanistan","Zambiya","Zimbabve"
];

const TIER_1 = new Set(["Amerika Birleşik Devletleri","İsviçre","Norveç","Lüksemburg","Singapur","Katar","Birleşik Arap Emirlikleri","Monako","İrlanda"]);
const TIER_2 = new Set(["Almanya","Birleşik Krallık","Fransa","Japonya","Kanada","Avustralya","Hollanda","İsveç","Danimarka","Güney Kore","İtalya","İspanya","Avusturya","Belçika","Finlandiya","Yeni Zelanda"]);
const TIER_3 = new Set(["Türkiye","Çin","Rusya","Brezilya","Suudi Arabistan","Polonya","Meksika","Hindistan","Endonezya","Malezya","Tayland","Güney Afrika","Arjantin","Şili","Kuveyt","Bahreyn","Yunanistan","Portekiz","Çekya","Romanya","Macaristan","Kazakistan"]);

export const COUNTRIES = RAW_COUNTRIES.slice(0, 193).map((name, i) => {
  let ecoTier = 0;
  if (TIER_1.has(name)) ecoTier = 3;
  else if (TIER_2.has(name)) ecoTier = 2;
  else if (TIER_3.has(name)) ecoTier = 1;

  const travelBase = [12000, 22000, 38000, 60000][ecoTier];
  const branchBase = [140000, 320000, 850000, 1800000][ecoTier];
  const incomeBase = [900, 2200, 5800, 13500][ecoTier];
  const multBase = [0.85, 1.15, 1.65, 2.25][ecoTier];

  return {
    id: i,
    name,
    travelCost: name === "Türkiye" ? 0 : travelBase + (i % 5) * 2500,
    branchCost: branchBase + (i % 6) * 15000,
    branchIncome: incomeBase + (i % 5) * 180,
    multiplier: multBase + (i % 4) * 0.08
  };
});

export const EDUCATIONS = [
  { id: "it", name: "Bilgisayar Mühendisliği", cost: 15000, minutes: 5, desc: "Yazılımcı ve teknoloji işlerini açar." },
  { id: "fin", name: "Finans & Uluslararası Ticaret", cost: 25000, minutes: 8, desc: "Ekonomist ve mega ticaret işlerini açar." },
  { id: "eng", name: "Makine & Otomasyon Müh.", cost: 40000, minutes: 12, desc: "Fabrika ve otomasyon kurulumunu açar." },
  { id: "med", name: "Tıp Fakültesi", cost: 55000, minutes: 15, desc: "Doktorluk ve sağlık sektörünü açar." },
  { id: "air", name: "Havacılık Yönetimi / Pilotaj", cost: 80000, minutes: 20, desc: "Pilotluk ve havalimanı açma yetkisi verir." }
];

export const JOBS = [
  { id: "waiter", name: "Garson", pay: 300, cooldown: 5, loanLimit: 50000, reqEdu: null },
  { id: "courier", name: "Kurye", pay: 420, cooldown: 6, loanLimit: 80000, reqEdu: null },
  { id: "electric", name: "Elektrik Ustası", pay: 650, cooldown: 7, loanLimit: 140000, reqEdu: null },
  { id: "dev", name: "Yazılım Mühendisi", pay: 1800, cooldown: 9, loanLimit: 350000, reqEdu: "it" },
  { id: "econ", name: "Ekonomist", pay: 2600, cooldown: 10, loanLimit: 500000, reqEdu: "fin" },
  { id: "autoeng", name: "Otomasyon Mühendisi", pay: 3500, cooldown: 11, loanLimit: 650000, reqEdu: "eng" },
  { id: "doctor", name: "Doktor", pay: 4500, cooldown: 12, loanLimit: 800000, reqEdu: "med" },
  { id: "pilot", name: "Kaptan Pilot", pay: 6500, cooldown: 15, loanLimit: 1000000, reqEdu: "air" }
];

export const BUSINESSES = [
  { id: "tea", name: "Çay Ocağı", cost: 5000, income: 35, reqEdu: null },
  { id: "cafe", name: "Modern Kafe", cost: 22000, income: 160, reqEdu: null },
  { id: "market", name: "Süpermarket", cost: 75000, income: 520, reqEdu: "fin" },
  { id: "factory", name: "Otomasyon Fabrikası", cost: 220000, income: 1800, reqEdu: "eng" },
  { id: "airport", name: "Uluslararası Havalimanı", cost: 1200000, income: 9500, reqEdu: "air" }
];

export const STOCKS = [
  { id: "GOLD", name: "Altın (gr)", price: 3200, type: "stock" },
  { id: "SILVER", name: "Gümüş (gr)", price: 42, type: "stock" },
  { id: "ERNS", name: "EarnRise Hisse", price: 1450, type: "stock" },
  { id: "TECH", name: "NovaTech AI", price: 2800, type: "stock" },
  { id: "AERO", name: "SkyLine Havacılık", price: 980, type: "stock" },
  { id: "BTC", name: "Bitcoin (BTC)", price: 95000, type: "crypto" },
  { id: "ETH", name: "Ethereum (ETH)", price: 12500, type: "crypto" },
  { id: "SOL", name: "Solana (SOL)", price: 4200, type: "crypto" },
  { id: "DOGE", name: "Dogecoin (DOGE)", price: 14, type: "crypto" },
  { id: "BNB", name: "BNB Coin", price: 18500, type: "crypto" }
];

export const CARS = [
  { id: "car1", name: "Şahin 1.6 Klasik", basePrice: 120000 },
  { id: "car2", name: "Fiat Egea Sedan", basePrice: 280000 },
  { id: "car3", name: "Renault Clio Hatchback", basePrice: 340000 },
  { id: "car4", name: "Toyota Corolla", basePrice: 460000 },
  { id: "car5", name: "Honda Civic Sport", basePrice: 540000 },
  { id: "car6", name: "Volkswagen Golf", basePrice: 610000 },
  { id: "car7", name: "Skoda Octavia", basePrice: 690000 },
  { id: "car8", name: "Volkswagen Passat", basePrice: 820000 },
  { id: "car9", name: "Peugeot 3008 SUV", basePrice: 950000 },
  { id: "car10", name: "Audi A3 Sedan", basePrice: 1150000 },
  { id: "car11", name: "BMW 320i M Sport", basePrice: 1450000 },
  { id: "car12", name: "Mercedes C200 AMG", basePrice: 1680000 },
  { id: "car13", name: "Tesla Model Y", basePrice: 1850000 },
  { id: "car14", name: "BMW 520i Executive", basePrice: 2400000 },
  { id: "car15", name: "Mercedes E300", basePrice: 2900000 },
  { id: "car16", name: "Audi Q7 Quattro", basePrice: 3600000 },
  { id: "car17", name: "Porsche Macan", basePrice: 4400000 },
  { id: "car18", name: "Range Rover Velar", basePrice: 5200000 },
  { id: "car19", name: "Porsche 911 Carrera", basePrice: 7800000 },
  { id: "car20", name: "Mercedes G63 AMG", basePrice: 11500000 },
  { id: "car21", name: "Lamborghini Huracan", basePrice: 16500000 },
  { id: "car22", name: "Ferrari F8 Tributo", basePrice: 22000000 }
];

export const HOUSES = [
  { id: "h1", name: "1+0 Stüdyo Daire", basePrice: 250000 },
  { id: "h2", name: "1+1 Şehir Dairesi", basePrice: 380000 },
  { id: "h3", name: "2+1 Aile Dairesi", basePrice: 540000 },
  { id: "h4", name: "3+1 Geniş Daire", basePrice: 760000 },
  { id: "h5", name: "4+1 Teras Daire", basePrice: 1050000 },
  { id: "h6", name: "Bahçeli Müstakil Ev", basePrice: 1350000 },
  { id: "h7", name: "Havuzlu Dublex", basePrice: 1750000 },
  { id: "h8", name: "Lüks Site İçi Villa", basePrice: 2400000 },
  { id: "h9", name: "Deniz Manzaralı Loft", basePrice: 3100000 },
  { id: "h10", name: "Kışlık Dağ Evi", basePrice: 3800000 },
  { id: "h11", name: "Butik Otel Binası", basePrice: 5200000 },
  { id: "h12", name: "Şehir Merkezi Ofis Katı", basePrice: 6800000 },
  { id: "h13", name: "Boğaz Hattı Yalısı", basePrice: 9500000 },
  { id: "h14", name: "Ticari Dükkan Bloğu", basePrice: 12000000 },
  { id: "h15", name: "Rezidans Kulesi", basePrice: 16500000 },
  { id: "h16", name: "Lojistik Depo Kampüsü", basePrice: 21000000 },
  { id: "h17", name: "Bölge AVM Merkezi", basePrice: 28000000 },
  { id: "h18", name: "5 Yıldızlı Tatil Köyü", basePrice: 38000000 },
  { id: "h19", name: "Özel Ada Malikânesi", basePrice: 55000000 },
  { id: "h20", name: "Uluslararası Plaza", basePrice: 75000000 }
];
