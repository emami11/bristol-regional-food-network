const fs = require('node:fs');
const path = require('node:path');

// Persistent demonstration store for F1.
// Designed for one running worker application.
const DATA_FILE = process.env.BRFN_LISTINGS_FILE ||
  path.join(__dirname, '../../data/listings.json');

const LISTING_FIELDS = [
  'productName', 'description', 'category', 'price', 'unit', 'quantity',
  'seasonStart', 'seasonEnd', 'farmOrigin', 'farmPostcode',
  'harvestDate', 'bestBefore', 'containsAllergens', 'allergens',
  'organicClaimed', 'certBody', 'certNumber', 'certExpiry'
];

function emptyState() {
  return { nextNumber: 1, listings: {} };
}

function readState() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') {
      return emptyState();
    }
    throw error;
  }
}

function writeState(state) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });

  const temporaryFile = `${DATA_FILE}.${process.pid}.tmp`;

  fs.writeFileSync(
    temporaryFile,
    JSON.stringify(state, null, 2),
    'utf8'
  );

  fs.renameSync(temporaryFile, DATA_FILE);
}

function pickFields(variables) {
  const result = {};

  for (const field of LISTING_FIELDS) {
    if (variables[field] !== undefined) {
      result[field] = variables[field];
    }
  }

  return result;
}

function saveDraft(variables, now = new Date().toISOString()) {
  const state = readState();

  const listingId = variables.listingId ||
    `LST-${String(state.nextNumber++).padStart(4, '0')}`;

  const existing = state.listings[listingId];

  const listing = {
    ...(existing || { createdAt: now }),
    ...pickFields(variables),
    listingId,
    status: 'DRAFT',
    updatedAt: now
  };

  state.listings[listingId] = listing;
  writeState(state);

  return listing;
}

function setStatus(
  listingId,
  status,
  extra = {},
  now = new Date().toISOString()
) {
  const state = readState();
  const listing = state.listings[listingId];

  if (!listing) {
    return null;
  }

  const updated = {
    ...listing,
    ...extra,
    status,
    updatedAt: now
  };

  state.listings[listingId] = updated;
  writeState(state);

  return updated;
}

function getListing(listingId) {
  const state = readState();
  return state.listings[listingId] || null;
}

// For automated tests only.
function reset() {
  fs.rmSync(DATA_FILE, { force: true });
}

module.exports = {
  saveDraft,
  setStatus,
  getListing,
  reset,
  LISTING_FIELDS
};
