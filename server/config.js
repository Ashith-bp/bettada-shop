/*
  Store settings. Change these to match your business.
  Secrets (Cashfree keys, admin password) go in the .env file, never here.
*/
const env = process.env;

const RESERVED = ["shop","collections","products","bulk","about","faq","contact","privacy","terms","shipping-policy","refund-policy","login","account","checkout","order","api","assets","css","js","robots","sitemap","healthz","grades","mock-pay","index","404"];
function checkAdminPath(p) {
  p = String(p || "admin").trim().toLowerCase().replace(/^\/+|\/+$/g, "");
  if (p === "admin") return p;
  if (!/^[a-z0-9-]{6,40}$/.test(p) || RESERVED.indexOf(p) >= 0) throw new Error("ADMIN_PATH must be 6 to 40 small letters, numbers or dashes, and not the name of an existing page. Example: owner-k7q2x9");
  return p;
}

module.exports = {
  /* ---------- Your business details (shown on the site, in policies and in the footer) ---------- */
  brand: "Malnad18 Global Trade",
  legalName: "Malnad18 Global Trade LLP",   // used in the footer and legal pages
  phone: "+91 96064 37298",
  phoneTel: "+919606437298",             // used for the tap-to-call link
  whatsapp: "919606437298",              // digits only, with country code. Powers every WhatsApp button
  email: "malnad18cfe@gmail.com",
  addressLines: ["Billenahalli, KR Pete", "Chikkamagalur, Karnataka 577133"],
  mapsQuery: "Billenahalli KR Pete Chikkamagalur 577133",
  fssai: "",                             // your FSSAI licence number, shown in the footer once filled in
  gstin: "",                             // optional, shown in the footer once filled in

  isProduction: env.NODE_ENV === "production",
  port: Number(env.PORT) || 3000,
  siteUrl: (env.SITE_URL || "").replace(/\/+$/, ""),   // for example https://www.bettadaestate.in

  cashfree: {
    appId: env.CASHFREE_APP_ID || "",
    secret: env.CASHFREE_SECRET_KEY || "",
    mode: env.CASHFREE_ENV === "production" ? "production" : "sandbox"
  },

  /* ---------- Bank transfer details (shown to customers who choose "Bank transfer" at checkout) ----------
     Fill these in. The Bank transfer option only appears once the account number is filled in. */
  bank: {
    accountName: env.BANK_ACCOUNT_NAME || "",     // for example "Malnad18 Global Trade"
    accountNumber: env.BANK_ACCOUNT_NUMBER || "",
    ifsc: env.BANK_IFSC || "",
    bankName: env.BANK_NAME || "",
    branch: env.BANK_BRANCH || "",
    accountType: env.BANK_ACCOUNT_TYPE || "Current",
    upi: env.BANK_UPI || ""                       // optional UPI ID, for example name@bank
  },

  /* ---------- Private admin address ----------
     Your admin page opens only at /<adminPath>, for example https://yourdomain.com/owner-k7q2x9 .
     Set ADMIN_PATH in Render's Environment (small letters, numbers and dashes, 6 to 40 characters).
     The old addresses /admin and /admin.html then stop working. You still log in with your admin email and password. */
  adminPath: checkAdminPath(env.ADMIN_PATH),

  admin: { email: (env.ADMIN_EMAIL || "").toLowerCase(), password: env.ADMIN_PASSWORD || "" },

  /* ---------- Delivery rules ---------- */
  shipping: {
    freeAbove: 1500,          // order value in rupees at or above which delivery is free
    homeState: "Karnataka",
    rates: {                  // rupees per block of weight
      home: 40,               // inside your home state
      south: 70,              // neighbouring southern states and Maharashtra
      rest: 100,              // rest of India
      remote: 150             // North East, Jammu and Kashmir, Ladakh, islands
    },
    kgPerBlock: 2,            // the rate is charged once for every started block of this many kg
    southStates: ["Tamil Nadu", "Kerala", "Andhra Pradesh", "Telangana", "Goa", "Maharashtra", "Puducherry"],
    remoteStates: ["Arunachal Pradesh", "Assam", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Sikkim", "Tripura",
      "Jammu and Kashmir", "Ladakh", "Andaman and Nicobar Islands", "Lakshadweep"]
  },

  bulkMinKg: 100,             // shown as the minimum bulk order on grade pages
  maxQtyPerLine: 20,          // above this the customer is asked to use the bulk enquiry form
  sessionDays: 30
};
