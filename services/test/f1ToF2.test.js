// F1 hands a published product to F2: the integration between the two processes.
const os = require('node:os');
const path = require('node:path');

// Use a temporary listings file so the test never touches data/listings.json.
process.env.BRFN_LISTINGS_FILE = path.join(
  os.tmpdir(),
  `brfn-f1tof2-test-${process.pid}.json`
);

const test = require('node:test');
const assert = require('node:assert/strict');

const store = require('../src/store/listings');
const { saveDraftListingHandler, publishProductHandler } = require('../src/workers/listingWorkers');
const { loadProductHandler } = require('../src/workers/loadProduct');
const { saveStockSeasonHandler } = require('../src/workers/saveStockSeason');

function fakeJob(variables) {
  const job = { key: 'test', variables, outcome: null };
  job.complete = async (vars) => { job.outcome = { type: 'complete', vars }; };
  job.fail = async (e) => { job.outcome = { type: 'fail', ...e }; };
  return job;
}

test('a product published by F1 can be loaded and restocked by F2', async () => {
  store.reset();
  await saveDraftListingHandler(fakeJob({
    productName: 'Heritage Carrots', quantity: 20,
    seasonStart: '2026-11-01', seasonEnd: '2027-02-28'
  }));
  await publishProductHandler(fakeJob({
    listingId: 'LST-0001', availability: { status: 'AVAILABLE', ordersOpen: true }
  }));

  // F2 "Load product listing"
  const load = fakeJob({ productId: 'LST-0001' });
  await loadProductHandler(load);
  assert.equal(load.outcome.type, 'complete');
  assert.equal(load.outcome.vars.productName, 'Heritage Carrots');
  assert.equal(load.outcome.vars.quantity, 20);
  assert.equal(load.outcome.vars.currentStatus, 'AVAILABLE');

  // F2a "Save stock and season dates" after an order of 5
  const save = fakeJob({
    productId: 'LST-0001', quantity: 15,
    seasonStart: '2026-11-01', seasonEnd: '2027-02-28'
  });
  await saveStockSeasonHandler(save);
  assert.equal(save.outcome.type, 'complete');
  assert.equal(save.outcome.vars.quantity, 15);
});
