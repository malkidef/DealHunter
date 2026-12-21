/** Product matching engine bundled inside the Firebase Functions source directory. */
"use strict";

const text = (v) => String(v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const tokens = (v) => [...new Set(text(v).split(/[^a-z0-9]+/).filter((w) => w.length > 2))];

// Canonical sector IDs keep old records compatible while allowing broader labels.
const CATEGORY_ALIASES = new Map([
  ["high-tech", "it"], ["informatique", "it"], ["informatique et electronique", "it"],
  ["electronique", "it"], ["electronics", "it"], ["it", "it"],
  ["auto", "vehicles"], ["automobile", "vehicles"], ["vehicules", "vehicles"],
  ["vehicules et transport", "vehicles"], ["transport", "vehicles"],
  ["industrie", "industrial"], ["machines", "industrial"],
  ["machines et equipements industriels", "industrial"], ["materiel industriel", "industrial"],
  ["materiaux", "construction"], ["construction", "construction"],
  ["construction et materiaux", "construction"], ["batiment", "construction"],
  ["mobilier", "furniture"], ["maison", "consumer"], ["maison et biens de consommation", "consumer"], ["mobilier et bureau", "furniture"],
  ["mode", "textile"], ["textile", "textile"], ["textile et habillement", "textile"],
  ["alimentaire", "food"], ["alimentation", "food"], ["alimentation et boissons", "food"],
  ["agriculture", "agri"], ["agricole", "agri"],
  ["sante", "medical"], ["medical", "medical"], ["materiel medical", "medical"], ["sante et materiel medical", "medical"],
  ["chimie", "chemicals"], ["chimie et consommables", "chemicals"],
  ["energie", "energy"], ["energie et environnement", "energy"],
  ["emballage", "packaging"], ["logistique", "packaging"], ["emballage et logistique", "packaging"],
  ["autre", "other"], ["autres", "other"], ["autre / a classer", "other"]
]);
const canonicalCategory = (value) => {
  const key = text(value).replace(/\s+/g, " ");
  return CATEGORY_ALIASES.get(key) || key;
};
const UNIT_ALIASES = new Map([
  ["piece", "unit"], ["pieces", "unit"], ["unite", "unit"], ["unites", "unit"],
  ["unit", "unit"], ["units", "unit"], ["pcs", "unit"], ["pc", "unit"],
  ["kg", "kg"], ["kilogramme", "kg"], ["kilogrammes", "kg"],
  ["tonne", "t"], ["tonnes", "t"], ["metric ton", "t"], ["t", "t"],
  ["litre", "l"], ["litres", "l"], ["liter", "l"], ["liters", "l"], ["l", "l"],
  ["metre", "m"], ["metres", "m"], ["meter", "m"], ["meters", "m"], ["m", "m"],
  ["m2", "m2"], ["m²", "m2"], ["m3", "m3"], ["m³", "m3"],
  ["carton", "carton"], ["cartons", "carton"], ["palette", "pallet"], ["palettes", "pallet"], ["pallet", "pallet"], ["pallets", "pallet"]
]);
const canonicalUnit = (value) => UNIT_ALIASES.get(text(value)) || text(value);

function scorePair(listing, request) {
  if (!listing || !request) return null;
  if (text(listing.status) !== "active" || text(request.status) !== "open") return null;
  if (listing.companyId && request.companyId && listing.companyId === request.companyId) return null;
  const now = Date.now();
  if (listing.availableUntil) {
    const availableUntil = Date.parse(listing.availableUntil);
    if (!Number.isFinite(availableUntil) || availableUntil <= now) return null;
  }
  if (request.neededBy) {
    const neededBy = Date.parse(request.neededBy);
    if (!Number.isFinite(neededBy) || neededBy <= now) return null;
  }
  if (!canonicalCategory(listing.category) || canonicalCategory(listing.category) !== canonicalCategory(request.category)) return null;
  if (!canonicalUnit(listing.unit) || canonicalUnit(listing.unit) !== canonicalUnit(request.unit)) return null;
  if (text(listing.currency || "EUR").toUpperCase() !== text(request.currency || "EUR").toUpperCase()) return null;

  const available = Number(listing.quantity);
  const wanted = Number(request.quantity);
  const price = Number(listing.unitPrice);
  const budget = request.maxUnitPrice == null || request.maxUnitPrice === "" ? null : Number(request.maxUnitPrice);
  if (!Number.isFinite(available) || !Number.isFinite(wanted) || !Number.isFinite(price) || !(available > 0) || !(wanted > 0) || available < wanted || !(price >= 0)) return null;
  if (budget !== null && (!Number.isFinite(budget) || price > budget)) return null;

  const listingWords = tokens(listing.productName);
  const requestWords = tokens(request.productName);
  if (!listingWords.length || !requestWords.length) return null;
  const overlap = listingWords.filter((word) => requestWords.includes(word)).length;
  const productRatio = overlap / Math.max(listingWords.length, requestWords.length);
  if (overlap === 0) return null;

  let score = 25 + Math.round(productRatio * 45) + 15; // category, product, sufficient quantity
  if (budget !== null) score += 10;
  const sameCity = text(listing.city) && text(listing.city) === text(request.city);
  const sameCountry = text(listing.countryCode || "FR") === text(request.countryCode || "FR");
  if (sameCity) score += 5;
  else if (sameCountry) score += 3;
  return Math.min(100, score);
}



function makeCandidates(listings, requests) {
  const out = [];
  for (const listing of listings) {
    for (const request of requests) {
      const compatibilityScore = scorePair(listing, request);
      if (compatibilityScore !== null) {
        out.push({ listingId: listing.$id, requestId: request.$id, compatibilityScore });
      }
    }
  }
  return out.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
}

module.exports = { scorePair, canonicalCategory, canonicalUnit, makeCandidates };
