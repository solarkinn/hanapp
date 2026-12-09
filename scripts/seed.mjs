// Seeds 21 demo stores with owners, products and a week of sales, including
// Aling Rosa's Grocery: a full grocery with every product in stock.
// Usage: npm run seed   (reads .env.local; needs SUPABASE_SECRET_KEY)
// Safe to re-run: it deletes and recreates every *@hanapp.demo account first.
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
const password = process.env.SEED_PASSWORD ?? "hanapp-demo-2026";
if (!url || !secret) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (service role) in .env.local");
  process.exit(1);
}
const db = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

// Deterministic randomness so every seed looks the same.
let seed = 20261222;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const int = (min, max) => Math.floor(rand() * (max - min + 1)) + min;
const HOUR = 3600_000;

const WEEKDAYS = (open, close, sunday = null) => ({
  mon: { open, close }, tue: { open, close }, wed: { open, close }, thu: { open, close },
  fri: { open, close }, sat: { open, close }, sun: sunday,
});

// [name, price, unit, category, aliases, threshold]
const CATALOG = {
  "Hardware & Construction": [
    ['PVC Pipe 2" (10 ft)', 185, "pc", "Plumbing", ["tubo", "2 inch pipe", "pvc 2"], 5],
    ['PVC Pipe 1/2" (10 ft)', 85, "pc", "Plumbing", ["tubo", "half inch pipe"], 5],
    ['PVC Elbow 2"', 25, "pc", "Plumbing", ["siko", "elbow"], 10],
    ["Teflon Tape", 15, "roll", "Plumbing", ["teplon", "thread tape"], 10],
    ["Portland Cement 40kg", 265, "bag", "Construction", ["semento", "cement"], 10],
    ["Common Wire Nails 2\"", 95, "kg", "Fasteners", ["pako", "nails"], 5],
    ["Concrete Nails 3\"", 120, "kg", "Fasteners", ["pako sa semento"], 5],
    ["Electrical Tape (Black)", 35, "roll", "Electrical", ["electric tape", "tape ng kuryente"], 10],
    ["THHN Wire #12 (per meter)", 38, "meter", "Electrical", ["kawad", "wire"], 50],
    ["LED Bulb 9W", 95, "pc", "Electrical", ["ilaw", "bumbilya", "light bulb"], 10],
    ["Paint Brush 2\"", 45, "pc", "Painting", ["brush", "pinsel"], 5],
    ["Boysen Latex White 1L", 260, "can", "Painting", ["pintura", "paint"], 4],
    ["Sandpaper #100", 12, "sheet", "Painting", ["liha"], 20],
    ["Claw Hammer", 280, "pc", "Tools", ["martilyo"], 3],
    ["Measuring Tape 5m", 150, "pc", "Tools", ["metro", "tape measure"], 3],
  ],
  "School & Office Supplies": [
    ["Yellow Pad (80 leaves)", 45, "pad", "Paper", ["yellow paper", "pad paper"], 10],
    ["Intermediate Pad Paper", 30, "pad", "Paper", ["intermediate paper"], 10],
    ["Bond Paper A4 (500 sheets)", 280, "ream", "Paper", ["bondpaper", "short bond"], 5],
    ["Bond Paper Long (500 sheets)", 310, "ream", "Paper", ["long bond"], 5],
    ["Ballpen Black (Panda)", 10, "pc", "Writing", ["bolpen", "pen"], 30],
    ["Ballpen Blue (Panda)", 10, "pc", "Writing", ["bolpen", "pen"], 30],
    ["Pencil No. 2", 8, "pc", "Writing", ["lapis"], 30],
    ["Highlighter Yellow", 25, "pc", "Writing", ["hilayt", "marker"], 10],
    ["Spiral Notebook", 35, "pc", "Notebooks", ["kuwaderno", "notebook"], 15],
    ["Index Cards 3x5 (100s)", 40, "pack", "Paper", ["index card"], 5],
    ["Long Brown Envelope", 6, "pc", "Filing", ["sobre", "envelope"], 20],
    ["Long Folder", 8, "pc", "Filing", ["folder"], 20],
    ["Scientific Calculator fx-991", 850, "pc", "Gadgets", ["calcu", "calculator"], 2],
    ["Glue Stick", 30, "pc", "Art", ["pandikit", "glue"], 10],
  ],
  "Sari-sari & Convenience": [
    ["Instant Pancit Canton", 18, "pack", "Noodles", ["pancit canton", "canton"], 20],
    ["Instant Noodles Chicken", 14, "pack", "Noodles", ["noodles", "mami"], 20],
    ["3-in-1 Coffee Sachet", 10, "sachet", "Drinks", ["kape", "coffee"], 30],
    ["Softdrink 1.5L", 75, "bottle", "Drinks", ["coke", "soda", "softdrinks"], 6],
    ["Bottled Water 500ml", 15, "bottle", "Drinks", ["tubig", "mineral water"], 12],
    ["Sardines 155g", 26, "can", "Canned", ["sardinas"], 12],
    ["Corned Beef 150g", 42, "can", "Canned", ["corned beef", "karne norte"], 6],
    ["White Bread Loaf", 65, "pc", "Bread", ["tinapay", "loaf bread"], 4],
    ["Eggs", 9, "pc", "Fresh", ["itlog"], 24],
    ["Bath Soap", 32, "pc", "Toiletries", ["sabon"], 10],
    ["Shampoo Sachet", 7, "sachet", "Toiletries", ["shampoo"], 24],
    ["Load Card ₱50", 50, "pc", "Load", ["load", "eload"], 5],
    ["Rice (per kilo)", 52, "kg", "Rice", ["bigas"], 10],
    ["Cooking Oil 1L", 95, "bottle", "Kitchen", ["mantika", "oil"], 5],
  ],
  "Phone & Gadget Accessories": [
    ["USB-C Charging Cable 1m", 150, "pc", "Cables", ["type c cable", "charger cord"], 5],
    ["Lightning Cable 1m", 180, "pc", "Cables", ["iphone cable", "lightning"], 5],
    ["Micro USB Cable", 99, "pc", "Cables", ["android cable"], 5],
    ["20W Fast Charger (USB-C)", 450, "pc", "Chargers", ["charger", "adapter", "fast charge"], 3],
    ["Power Bank 10000mAh", 799, "pc", "Power", ["powerbank"], 3],
    ["Tempered Glass (Universal 6.5\")", 120, "pc", "Protection", ["screen protector", "tempered"], 8],
    ["Phone Case Clear (Universal)", 150, "pc", "Protection", ["case", "cover"], 5],
    ["Wired Earphones", 199, "pc", "Audio", ["earphone", "headset"], 4],
    ["Bluetooth Earbuds", 899, "pc", "Audio", ["wireless earphones", "tws"], 2],
    ["Memory Card 64GB", 450, "pc", "Storage", ["sd card", "micro sd"], 3],
    ["OTG Adapter USB-C", 80, "pc", "Adapters", ["otg"], 5],
    ["Phone Stand", 120, "pc", "Accessories", ["holder", "stand"], 3],
  ],
  "Pharmacy & Health": [
    ["Paracetamol 500mg", 5, "tablet", "Fever & Pain", ["biogesic", "pain reliever", "gamot sa lagnat"], 50],
    ["Ibuprofen 200mg", 8, "tablet", "Fever & Pain", ["advil", "pain reliever"], 30],
    ["Loperamide 2mg", 9, "capsule", "Stomach", ["diatabs", "gamot sa pagtatae"], 20],
    ["Cetirizine 10mg", 12, "tablet", "Allergy", ["allergy medicine", "allerkid"], 20],
    ["Vitamin C 500mg", 7, "tablet", "Vitamins", ["ascorbic acid", "bitamina"], 30],
    ["Face Mask (50s)", 120, "box", "Protection", ["mask", "facemask"], 5],
    ["Isopropyl Alcohol 70% 500ml", 85, "bottle", "First Aid", ["alcohol", "alkohol"], 6],
    ["Adhesive Bandage (10s)", 35, "pack", "First Aid", ["band-aid", "bandaid"], 8],
    ["Oral Rehydration Salts", 15, "sachet", "Stomach", ["oresol", "ors"], 15],
    ["Cough Syrup 60ml", 145, "bottle", "Cough & Cold", ["gamot sa ubo", "cough medicine"], 5],
    ["Digital Thermometer", 180, "pc", "Devices", ["thermometer"], 2],
  ],
};
CATALOG["Grocery & Food"] = CATALOG["Sari-sari & Convenience"];

// A fuller grocery list for the featured store, with typical Metro Manila prices.
const GROCERY = [
  ["Rice, Well-milled (per kilo)", 50, "kg", "Rice", ["bigas", "rice"], 25],
  ["Jasmine Rice (per kilo)", 62, "kg", "Rice", ["bigas", "jasmine"], 15],
  ["Sardines in Tomato Sauce 155g", 26, "can", "Canned", ["sardinas", "sardines"], 12],
  ["Corned Beef 150g", 42, "can", "Canned", ["corned beef", "karne norte"], 8],
  ["Tuna Flakes 155g", 38, "can", "Canned", ["tuna", "tuna flakes"], 8],
  ["Meat Loaf 150g", 30, "can", "Canned", ["meatloaf", "luncheon"], 8],
  ["Instant Pancit Canton", 18, "pack", "Noodles", ["pancit canton", "canton"], 20],
  ["Instant Noodles Chicken", 14, "pack", "Noodles", ["noodles", "mami"], 20],
  ["Spaghetti Pasta 1kg", 95, "pack", "Noodles", ["spaghetti", "pasta"], 6],
  ["Soy Sauce 1L", 52, "bottle", "Condiments", ["toyo", "soy sauce"], 6],
  ["Cane Vinegar 1L", 45, "bottle", "Condiments", ["suka", "vinegar"], 6],
  ["Fish Sauce 750ml", 55, "bottle", "Condiments", ["patis", "fish sauce"], 5],
  ["Banana Ketchup 320g", 32, "bottle", "Condiments", ["ketchup", "catsup"], 6],
  ["Iodized Salt 1kg", 28, "pack", "Condiments", ["asin", "salt"], 6],
  ["White Sugar (per kilo)", 85, "kg", "Baking", ["asukal", "sugar"], 10],
  ["Brown Sugar (per kilo)", 78, "kg", "Baking", ["asukal na pula", "brown sugar"], 10],
  ["Cooking Oil 1L", 95, "bottle", "Kitchen", ["mantika", "oil"], 8],
  ["Evaporated Milk 370ml", 38, "can", "Dairy", ["evap", "evaporada"], 10],
  ["Condensed Milk 300ml", 55, "can", "Dairy", ["condensada", "condensed"], 8],
  ["Powdered Milk 300g", 120, "pack", "Dairy", ["gatas", "milk powder"], 5],
  ["Pandesal (10 pcs)", 30, "pack", "Bread", ["pandesal", "tinapay"], 8],
  ["White Bread Loaf", 65, "pc", "Bread", ["tinapay", "loaf bread"], 4],
  ["Eggs", 9, "pc", "Fresh", ["itlog", "egg"], 30],
  ["Red Onion (per kilo)", 140, "kg", "Fresh", ["sibuyas", "onion"], 5],
  ["Garlic (per kilo)", 160, "kg", "Fresh", ["bawang", "garlic"], 4],
  ["Tomato (per kilo)", 80, "kg", "Fresh", ["kamatis", "tomato"], 5],
  ["3-in-1 Coffee Sachet", 10, "sachet", "Drinks", ["kape", "coffee"], 30],
  ["Bottled Water 1L", 25, "bottle", "Drinks", ["tubig", "mineral water"], 12],
  ["Softdrink 1.5L", 75, "bottle", "Drinks", ["coke", "soda", "softdrinks"], 6],
  ["Laundry Powder 1kg", 98, "pack", "Household", ["sabon panlaba", "detergent"], 6],
  ["Dishwashing Liquid 250ml", 45, "bottle", "Household", ["panghugas", "dishwashing"], 6],
  ["Bath Soap", 32, "pc", "Household", ["sabon", "soap"], 10],
];

const STORES = [
  ["Mang Ben Hardware", "Hardware & Construction", "Plumbing, electrical and construction supplies since 1998.", "45 Kalayaan Ave., Brgy. Central", "Quezon City", 14.6507, 121.0437, WEEKDAYS("07:30", "18:00", { open: "08:00", close: "12:00" }), "0917 555 0101"],
  ["Diliman School Supplies", "School & Office Supplies", "Everything for UP students: paper, pens, printing.", "12 Maginhawa St., Teachers Village", "Quezon City", 14.6390, 121.0600, WEEKDAYS("08:00", "20:00", { open: "10:00", close: "17:00" }), "0918 555 0102"],
  ["Aling Nena's Sari-sari", "Sari-sari & Convenience", "Your neighborhood store. Open early, closes late.", "8 Mapagkawanggawa St., Brgy. Pinyahan", "Quezon City", 14.6420, 121.0510, WEEKDAYS("06:00", "22:00", { open: "06:00", close: "22:00" }), "0919 555 0103"],
  ["Katipunan Gadget Hub", "Phone & Gadget Accessories", "Chargers, cables, cases and power banks.", "301 Katipunan Ave.", "Quezon City", 14.6380, 121.0740, WEEKDAYS("10:00", "21:00", { open: "10:00", close: "21:00" }), "0927 555 0104"],
  ["Botika ng Bayan Teachers Village", "Pharmacy & Health", "Generic medicines at fair prices.", "22 Matalino St.", "Quezon City", 14.6440, 121.0570, WEEKDAYS("07:00", "21:00", { open: "08:00", close: "18:00" }), "0928 555 0105"],
  ["Sampaloc Construction Supply", "Hardware & Construction", "Cement, steel bars, nails, and paint.", "1450 España Blvd.", "Manila", 14.6096, 120.9890, WEEKDAYS("08:00", "17:00"), "0929 555 0106"],
  ["U-Belt Print & Supplies", "School & Office Supplies", "Bond paper, photocopy, binding near the universities.", "820 P. Noval St., Sampaloc", "Manila", 14.6080, 120.9910, WEEKDAYS("07:00", "21:00", { open: "09:00", close: "18:00" }), "0930 555 0107"],
  ["Tindahan ni Kuya Jun", "Sari-sari & Convenience", "Load, snacks, drinks and basic groceries.", "55 Dapitan St., Sampaloc", "Manila", 14.6130, 120.9930, WEEKDAYS("05:30", "23:00", { open: "05:30", close: "23:00" }), "0931 555 0108"],
  ["Recto Phone Accessories", "Phone & Gadget Accessories", "Affordable accessories for all phone brands.", "Stall 14, C.M. Recto Ave.", "Manila", 14.6035, 120.9845, WEEKDAYS("09:00", "19:00", { open: "10:00", close: "18:00" }), "0932 555 0109"],
  ["España Family Pharmacy", "Pharmacy & Health", "Medicines, vitamins and first aid.", "1100 España Blvd.", "Manila", 14.6115, 120.9870, WEEKDAYS("07:00", "22:00", { open: "07:00", close: "22:00" }), "0933 555 0110"],
  ["Marikina Hardware Center", "Hardware & Construction", "Tools and supplies for home repair.", "J.P. Rizal St., Brgy. Sta. Elena", "Marikina", 14.6320, 121.0980, WEEKDAYS("08:00", "18:00"), "0934 555 0111"],
  ["Riverbanks School & Office", "School & Office Supplies", "School supplies and office essentials.", "A. Bonifacio Ave., Brgy. Barangka", "Marikina", 14.6290, 121.0830, WEEKDAYS("09:00", "19:00", { open: "10:00", close: "16:00" }), "0935 555 0112"],
  ["Concepcion Mini Mart", "Grocery & Food", "Groceries, rice, and everyday needs.", "Bayan-Bayanan Ave., Concepcion Uno", "Marikina", 14.6500, 121.1030, WEEKDAYS("07:00", "21:00", { open: "07:00", close: "21:00" }), "0936 555 0113"],
  ["Pasig Gadget Corner", "Phone & Gadget Accessories", "Original and budget gadget accessories.", "Caruncho Ave., Malinao", "Pasig", 14.5650, 121.0790, WEEKDAYS("10:00", "20:00", { open: "11:00", close: "19:00" }), "0937 555 0114"],
  ["Kapitolyo Botika", "Pharmacy & Health", "Friendly neighborhood pharmacy.", "1st St., Kapitolyo", "Pasig", 14.5700, 121.0610, WEEKDAYS("08:00", "21:00", { open: "09:00", close: "17:00" }), "0938 555 0115"],
  ["Ortigas Builders Depot", "Hardware & Construction", "Construction materials and electrical supplies.", "Shaw Blvd., Brgy. Oranbo", "Pasig", 14.5800, 121.0560, WEEKDAYS("08:00", "17:30"), "0939 555 0116"],
  ["Makati Office Essentials", "School & Office Supplies", "Office paper, filing and printer supplies.", "Jupiter St., Bel-Air", "Makati", 14.5630, 121.0290, WEEKDAYS("08:00", "18:00"), "0940 555 0117"],
  ["Poblacion 24/7 Store", "Sari-sari & Convenience", "Open all day, every day.", "P. Burgos St., Poblacion", "Makati", 14.5650, 121.0300, WEEKDAYS("00:00", "23:59", { open: "00:00", close: "23:59" }), "0941 555 0118"],
  ["Guadalupe Mobile Accessories", "Phone & Gadget Accessories", "Phone cases, chargers and repairs.", "EDSA Guadalupe Nuevo", "Makati", 14.5660, 121.0450, WEEKDAYS("10:00", "20:00", { open: "10:00", close: "20:00" }), "0942 555 0119"],
  ["San Antonio Village Pharmacy", "Pharmacy & Health", "Medicines and health essentials.", "Kalayaan Ave., San Antonio", "Makati", 14.5640, 121.0180, WEEKDAYS("07:00", "20:00", { open: "08:00", close: "14:00" }), "0943 555 0120"],
  // Featured, fictional grocery: a full catalog with every product in stock.
  [
    "Aling Rosa's Grocery", "Grocery & Food", "Rice, canned goods, fresh produce and everyday needs for the whole barangay.",
    "18 Malakas St., Brgy. Pinyahan", "Quezon City", 14.6455, 121.0490,
    WEEKDAYS("06:00", "21:00", { open: "06:00", close: "21:00" }), "0944 555 0121",
    { email: "rosa@hanapp.demo", ownerName: "Rosa Dela Cruz", catalog: GROCERY, allInStock: true },
  ],
];

async function deleteDemoUsers() {
  for (let page = 1; ; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const demo = data.users.filter((u) => u.email?.endsWith("@hanapp.demo"));
    for (const u of demo) await db.auth.admin.deleteUser(u.id);
    if (data.users.length < 200) break;
  }
}

async function must(promise) {
  const { data, error } = await promise;
  if (error) throw new Error(error.message);
  return data;
}

async function seedStore(i, [name, category, description, address, city, lat, lng, hours, phone, options = {}]) {
  const email = options.email ?? (i === 0 ? "ben@hanapp.demo" : `owner${String(i + 1).padStart(2, "0")}@hanapp.demo`);
  const ownerName = options.ownerName ?? (i === 0 ? "Ben Santos" : `${name} Owner`);
  const { user } = await must(
    db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { name: ownerName, role: "owner" } }),
  );

  const store = await must(
    db.from("stores").insert({
      owner_id: user.id, name, category, description, address, city, latitude: lat, longitude: lng, hours,
      contact_phone: phone, contact_email: email,
      contact_link: `https://m.me/${name.toLowerCase().replace(/[^a-z0-9]+/g, "")}`,
    }).select("id").single(),
  );

  const now = Date.now();
  const createdAt = new Date(now - 9 * 24 * HOUR).toISOString();
  const catalog = options.catalog ?? CATALOG[category];
  const rows = catalog.map(([pname, price, unit, pcat, aliases, threshold], j) => {
    let quantity = int(threshold + 3, threshold * 6 + 20);
    let stale = false;
    if (options.allInStock) {
      // Well above the low-stock threshold, even after a week of sales, and freshly updated.
      quantity = int(threshold * 3 + 10, threshold * 6 + 40);
    } else {
      // A few deliberate demo cases: out of stock, few left, and stale stock (>24h old).
      if (j === 1) quantity = 0;
      if (j === 3) quantity = Math.max(1, Math.floor(threshold / 2));
      stale = j === catalog.length - 1;
    }
    return {
      store_id: store.id, name: pname, price, unit, category: pcat, aliases, quantity,
      low_stock_threshold: threshold, created_at: createdAt,
      updated_at: new Date(now - (stale ? 40 : int(1, 20)) * HOUR).toISOString(),
    };
  });
  const products = await must(db.from("products").insert(rows).select("id, name, price, quantity, unit"));

  // A week of sales. Stock history is rebuilt so end-of-day reports add up.
  const sales = [];
  const soldBy = new Map();
  for (let day = 6; day >= 0; day--) {
    const count = int(6, 18);
    for (let k = 0; k < count; k++) {
      const p = products[int(0, products.length - 1)];
      const manilaMidnight = new Date(new Date(now + 8 * HOUR).toISOString().slice(0, 10) + "T00:00:00+08:00").getTime();
      const soldAt = manilaMidnight - day * 24 * HOUR + int(8 * 60, 19 * 60) * 60_000;
      if (soldAt > now) continue;
      const quantity = int(1, 3);
      sales.push({
        store_id: store.id, product_id: p.id, product_name: p.name, quantity, unit_price: p.price,
        sold_at: new Date(soldAt).toISOString(), recorded_by: user.id,
      });
      soldBy.set(p.id, (soldBy.get(p.id) ?? 0) + quantity);
    }
  }
  if (sales.length) await must(db.from("sales").insert(sales));

  // The insert trigger logged each product's current stock as "initial" just now.
  // Move it back in time and size it so initial - sales = current stock.
  await must(db.from("stock_movements").delete().eq("store_id", store.id));
  await must(
    db.from("stock_movements").insert([
      ...products.map((p) => ({
        store_id: store.id, product_id: p.id, delta: p.quantity + (soldBy.get(p.id) ?? 0),
        reason: "initial", created_at: createdAt,
      })),
      ...sales.map((s) => ({
        store_id: store.id, product_id: s.product_id, delta: -s.quantity, reason: "sale", created_at: s.sold_at,
      })),
    ]),
  );

  console.log(`  ✓ ${name} (${products.length} products, ${sales.length} sales) · ${email}`);
}

console.log("Removing old demo accounts…");
await deleteDemoUsers();
console.log("Creating demo stores…");
for (const [i, s] of STORES.entries()) await seedStore(i, s);
console.log(`\nDone. Log in as ben@hanapp.demo, rosa@hanapp.demo (Aling Rosa's Grocery) or owner02…owner20@hanapp.demo with password: ${password}`);
