/*
  YOUR PRODUCT CATALOGUE. This is the only file you edit to change collections and products.

  HOW TO ...
  * Remove a product:     delete its whole { ... }, block from "products" below.
  * Remove a collection:  delete its { ... }, block from "collections", and delete or move every product that is in it.
  * Add a collection:     copy a block in "collections", change the words. "address" is the web address part
                          (small letters, numbers and dashes only, for example "green-beans" gives /collections/green-beans).
  * Add a product:        copy a block in "products", change the words, and set "collection" to a collection's address.
  * Online sale:          give the product "packs". Each pack is ["name", grams, price in rupees].
  * Bulk, price on request: leave "packs" out (or write packs: []). Customers see an enquiry form instead.
  * Photo:                save a JPG named after the product address in public/assets/products/
                          (product address "arabica-peaberry" uses public/assets/products/arabica-peaberry.jpg).
  * Order on the website: products and collections appear in the same order as they are listed here.

  After you change this file, save it (and on a live site, commit it). The site updates when it restarts.
  If you make a mistake, the site refuses to start and says exactly what to fix.

  Prices here are STARTING prices. Once your shop is live you can change prices and stock from /admin.html,
  and those changes are kept.

  Keep each text inside its quote marks "like this". Do not remove the commas at the end of lines.
*/

const ARABICA = "Smooth body, rich aroma";
const ROBUSTA = "Strong body, bold taste";
const PEPPER = "Bold aroma, strong pungency";
const BULK = "Bulk and export";

module.exports = {
  collections: [
    { address: "coffee-powders", name: "Coffee Powders", picture: "powder",
      blurb: "Pure Arabica and Robusta coffee powder.",
      description: "Pure coffee powder from our Chikkamagaluru estate, with no chicory and no additives. Made for South Indian filter, French press and pour-over." },

    { address: "arabica-coffee", name: "Arabica Coffee", picture: "cherry",
      blurb: "Plantation A/B, Peaberry and Cherry grades.",
      description: "Arabica grades from our estate in Chikkamagalur, with a smooth body and rich aroma. Sun-dried and export quality, supplied in bulk across India." },

    { address: "robusta-coffee", name: "Robusta Coffee", picture: "bean",
      blurb: "Cherry AB and Kaapi Royale grades.",
      description: "Robusta grades from our estate with a strong body and bold taste. Sun-dried and export quality, supplied in bulk across India." },

    { address: "black-pepper", name: "Black Pepper", picture: "pepper",
      blurb: "Whole dried pepper, plus MG1, TGSEB and FAQ grades.",
      description: "Black pepper from the vines on our estate, with bold aroma and strong pungency. Buy a pack for your kitchen, or ask for a bulk quote on the MG1, TGSEB and FAQ grades." }
  ],

  products: [
    /* ---------- Sold online by the pack ---------- */
    { id: "arabica", address: "arabica-coffee-powder", collection: "coffee-powders",
      name: "100% Pure Arabica Coffee Powder (Original)", tagline: "Smooth, Aromatic & Low Acidity", label: "Ground coffee",
      about: "Pure Arabica coffee powder, smooth and aromatic.",
      points: [
        "Hand-picked ripe Arabica cherries from high-altitude Chikkamagaluru estates.",
        "Medium-dark roasted for chocolatey, nutty notes and a rich aroma.",
        "100% pure coffee, zero chicory, zero additives. Ideal for South Indian filter, French press and pour-over."
      ],
      packs: [["500 g", 500, 800], ["1 kg", 1000, 1500]] },

    { id: "pepper", address: "black-pepper-whole", collection: "black-pepper",
      name: "Sun-Dried Black Peppercorns (Kalumenasu)", tagline: "Bold, Pungent & Naturally Sun-Cured", label: "Whole dried peppercorns",
      about: "Kalumenasu, whole black pepper grown on our estate.",
      points: [
        "Harvested at peak maturity from vines climbing our shade trees.",
        "Naturally sun-dried on clean estate yards to lock in aroma and natural essential oils.",
        "Bold, unpolished peppercorns, ideal for spice grinders, rasam and everyday seasoning."
      ],
      packs: [["500 g", 500, 800], ["1 kg", 1000, 1500]] },

    /* ---------- Price on request (no packs yet). Add packs: [...] to sell one online. ---------- */
    { id: "robusta-powder", address: "robusta-coffee-powder", collection: "coffee-powders", minKg: 5,
      name: "100% Pure Robusta Coffee Powder (Original)", tagline: "Bold, Strong & Full-Bodied", label: "Ground coffee",
      about: "Pure Robusta coffee powder, bold and strong.",
      points: [
        "Sourced from dense, low-elevation Malnad estates for a maximum caffeine kick.",
        "Dark roasted for deep, earthy flavor and a thick, velvety crema.",
        "Built for those who love an intense, wake-up-call black coffee or a strong milk decoction."
      ] },

    /* ---------- Bulk grades: price on request ---------- */
    { id: "arabica-plantation-ab", address: "arabica-plantation-ab", collection: "arabica-coffee",
      name: "Arabica Plantation A/B", tagline: ARABICA, label: BULK,
      about: "Arabica Plantation A/B grades from our estate. Smooth body and rich aroma. Sun-dried and export quality, supplied in bulk across India." },
    { id: "arabica-peaberry", address: "arabica-peaberry", collection: "arabica-coffee",
      name: "Arabica Peaberry", tagline: ARABICA, label: BULK,
      about: "Arabica Peaberry from our estate, the round single-bean grade. Smooth body and rich aroma. Sun-dried and export quality." },
    { id: "arabica-cherry", address: "arabica-cherry", collection: "arabica-coffee",
      name: "Arabica Cherry", tagline: ARABICA, label: BULK,
      about: "Arabica Cherry from our estate. Smooth body and rich aroma. Sun-dried and export quality, supplied in bulk across India." },

    { id: "robusta-cherry-ab", address: "robusta-cherry-ab", collection: "robusta-coffee",
      name: "Robusta Cherry AB", tagline: ROBUSTA, label: BULK,
      about: "Robusta Cherry AB from our estate. Strong body and bold taste. Sun-dried and export quality, supplied in bulk across India." },
    { id: "robusta-kaapi-royale", address: "robusta-kaapi-royale", collection: "robusta-coffee",
      name: "Robusta Kaapi Royale", tagline: ROBUSTA, label: BULK,
      about: "Kaapi Royale Robusta from our estate. Strong body and bold taste. Sun-dried and export quality, supplied in bulk across India." },

    { id: "pepper-mg1", address: "black-pepper-mg1", collection: "black-pepper",
      name: "Black Pepper MG1", tagline: PEPPER, label: BULK,
      about: "Malabar Garbled 1 (MG1) black pepper from our estate. Bold aroma and strong pungency. Sun-dried and export quality." },
    { id: "pepper-tgseb", address: "black-pepper-tgseb", collection: "black-pepper",
      name: "Black Pepper TGSEB", tagline: PEPPER, label: BULK,
      about: "Tellicherry Garbled Special Extra Bold (TGSEB) black pepper from our estate. Bold aroma and strong pungency. Sun-dried and export quality." },
    { id: "pepper-faq", address: "black-pepper-faq", collection: "black-pepper",
      name: "Black Pepper FAQ", tagline: PEPPER, label: BULK,
      about: "Fair Average Quality (FAQ) black pepper from our estate. Bold aroma and strong pungency. Sun-dried and export quality." }
  ]
};
