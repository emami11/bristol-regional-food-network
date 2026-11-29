const test = require('node:test');
const assert = require('node:assert/strict');

const { getProduct, saveProduct } = require('../src/workers/productStore');
const {
  flagProductReviewHandler,
  listFlaggedProducts
} = require('../src/workers/flagProductReview');

const productId = 'BRFN-DEMO-001';

function fakeJob(variables) {
  return {
    variables,
    complete(result) {
      this.result = result;
    },
    fail(error) {
      this.failure = error;
    }
  };
}

test('flags the product from the multi-instance element and closes orders', async () => {
  const original = getProduct(productId);

  try {
    const job = fakeJob({ product: { productId } });

    await flagProductReviewHandler(job);

    assert.equal(job.result.flaggedForReview, true);
    assert.equal(job.result.flaggedProductId, productId);
    assert.equal(getProduct(productId).flaggedForReview, true);
    assert.equal(getProduct(productId).ordersOpen, false);
    assert.ok(listFlaggedProducts().some(entry => entry.productId === productId));
  } finally {
    saveProduct(productId, { ...original, flaggedForReview: undefined, reviewReason: undefined });
  }
});

test('an unknown product is still flagged for an admin to look at', async () => {
  const job = fakeJob({ productId: 'BRFN-UNKNOWN' });

  await flagProductReviewHandler(job);

  assert.equal(job.result.flaggedProductId, 'BRFN-UNKNOWN');
});

test('fails when there is no product to flag', async () => {
  const job = fakeJob({});

  await flagProductReviewHandler(job);

  assert.match(job.failure.errorMessage, /No product to flag/);
});
