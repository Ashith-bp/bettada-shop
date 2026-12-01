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
const QUOTE = "Price on request";

module.exports = {
  collections: [
    { address: "arabica-coffee", name: "Arabica Coffee", picture: "cherry",
      blurb: "Powder with chicory, parchment and cherry.",
      description: "Arabica coffee (Coffea arabica) from the Western Ghats of India: powder with chicory added, parchment and cherry. Buy powder by the pack, or ask us for a quote on any product in any quantity, in India and worldwide." },

    { address: "robusta-coffee", name: "Robusta Coffee", picture: "bean",
      blurb: "Powder with chicory, parchment and cherry.",
      description: "Robusta coffee from the Western Ghats of India: powder with chicory added, parchment and cherry. Ask us for a quote in any quantity, in India and worldwide." },

    { address: "black-pepper", name: "Black Pepper", picture: "pepper",
      blurb: "Black pepper (Piper nigrum), sun-dried.",
      description: "Black pepper (Piper nigrum) from the Western Ghats of India, with bold aroma and strong pungency. Buy a pack for your kitchen, or ask us for a quote in any quantity, in India and worldwide." }
  ],

  products: [
    /* ---------- ARABICA ---------- */
    { id: "arabica", address: "arabica-coffee-powder", collection: "arabica-coffee",
      name: "Arabica Coffee Powder (with Chicory)", tagline: "Smooth, Aromatic & Low Acidity", label: "Ground coffee",
      about: "Arabica coffee powder with chicory added, smooth and aromatic.",
      points: [
        "Made from Arabica coffee (Coffea arabica) grown in the Western Ghats of India.",
        "Medium-dark roasted for chocolatey, nutty notes and a rich aroma.",
        "Arabica coffee powder with chicory added, for a thick, traditional filter-coffee body. Ideal for South Indian filter coffee."
      ],
      packs: [["500 g", 500, 800], ["1 kg", 1000, 1500]] },

    { id: "arabica-parchment", address: "arabica-parchment", collection: "arabica-coffee", minKg: 1,
      name: "Arabica Parchment (Coffea arabica)", tagline: ARABICA, label: QUOTE,
      about: "Arabica parchment coffee from our estate, supplied in any quantity at a quoted price.",
      points: [
        "Arabica (Coffea arabica) coffee beans in parchment, dried at origin.",
        "Supplied in any quantity, within India and worldwide.",
        "Send us the quantity and destination and we reply with a quoted price."
      ] },

    { id: "arabica-cherry", address: "arabica-cherry", collection: "arabica-coffee", minKg: 1,
      name: "Arabica Cherry", tagline: ARABICA, label: QUOTE,
      about: "Dried Arabica coffee cherry from our estate, supplied in any quantity at a quoted price.",
      points: [
        "Arabica (Coffea arabica) coffee cherry, sun-dried at origin.",
        "Supplied in any quantity, within India and worldwide.",
        "Send us the quantity and destination and we reply with a quoted price."
      ] },

    /* ---------- ROBUSTA ---------- */
    { id: "robusta-powder", address: "robusta-coffee-powder", collection: "robusta-coffee", minKg: 1,
      name: "Robusta Coffee Powder (with Chicory)", tagline: "Bold, Strong & Full-Bodied", label: "Ground coffee",
      about: "Robusta coffee powder with chicory added, bold and strong.",
      points: [
        "Sourced from dense, low-elevation Malnad estates for a maximum caffeine kick.",
        "Dark roasted for deep, earthy flavor and a thick, velvety crema.",
        "Robusta coffee powder with chicory added. Built for those who love an intense, strong filter coffee or milk decoction."
      ] },

    { id: "robusta-parchment", address: "robusta-parchment", collection: "robusta-coffee", minKg: 1,
      name: "Robusta Parchment", tagline: ROBUSTA, label: QUOTE,
      about: "Robusta parchment coffee from our estate, supplied in any quantity at a quoted price.",
      points: [
        "Robusta (Coffea canephora) coffee beans in parchment, dried at origin.",
        "Supplied in any quantity, within India and worldwide.",
        "Send us the quantity and destination and we reply with a quoted price."
      ] },

    { id: "robusta-cherry", address: "robusta-cherry", collection: "robusta-coffee", minKg: 1,
      name: "Robusta Cherry", tagline: ROBUSTA, label: QUOTE,
      about: "Dried Robusta coffee cherry from our estate, supplied in any quantity at a quoted price.",
      points: [
        "Robusta (Coffea canephora) coffee cherry, sun-dried at origin.",
        "Supplied in any quantity, within India and worldwide.",
        "Send us the quantity and destination and we reply with a quoted price."
      ] },

    /* ---------- BLACK PEPPER ---------- */
    { id: "pepper", address: "black-pepper-whole", collection: "black-pepper",
      name: "Black Pepper (Piper nigrum)", tagline: "Bold, Pungent & Naturally Sun-Cured", label: "Whole dried peppercorns",
      about: "Whole black pepper (Piper nigrum), sun-dried on our estate.",
      points: [
        "Harvested at peak maturity from vines climbing our shade trees.",
        "Naturally sun-dried on clean estate yards to lock in aroma and natural essential oils.",
        "Bold, unpolished peppercorns, ideal for spice grinders, rasam and everyday seasoning."
      ],
      packs: [["500 g", 500, 800], ["1 kg", 1000, 1500]] }
  ]
};
