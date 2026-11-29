// BRFN Sprint 3 - Flag Product Review Worker (F2)
//
// Runs on F2 "Flag product for admin review" when the daily seasonal
// check (T3) catches INVALID_STOCK from F2a for one product.
// The product is marked for an administrator to check instead of the
// whole multi-instance check failing. In Task 2 this becomes a row in
// an admin review queue in the database.

const { getProduct, saveProduct } = require('./productStore');

// Simulated admin review queue; resets when the workers restart.
const reviewQueue = [];

/**
 * Inside F2's multi-instance subprocess the product being checked is
 * the local variable `product`, so read the ID from there first.
 */
async function flagProductReviewHandler(job) {
  const variables = job.variables || {};
  const productId = variables.product?.productId || variables.productId;

  if (!productId) {
    return job.fail({
      errorMessage: 'No product to flag for review',
      retries: 0
    });
  }

  const reviewReason =
    variables.errorMessage ||
    'Invalid stock record found during the daily seasonal check';
  const flaggedAt = new Date().toISOString();

  reviewQueue.push({ productId, reviewReason, flaggedAt });

  // Mark the stored product so it is not offered while under review.
  if (getProduct(productId)) {
    saveProduct(productId, {
      flaggedForReview: true,
      ordersOpen: false,
      reviewReason
    });
  }

  console.log(`[flag-product-review] ${productId}: ${reviewReason}`);

  return job.complete({
    flaggedForReview: true,
    flaggedProductId: productId,
    reviewReason,
    flaggedAt
  });
}

function listFlaggedProducts() {
  return reviewQueue.map(entry => ({ ...entry }));
}

module.exports = {
  flagProductReviewHandler,
  listFlaggedProducts
};
