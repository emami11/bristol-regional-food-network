// Shared in-memory demonstration catalogue for BRFN Sprint 3.
// Data resets when the worker application restarts.

const products = {
  'BRFN-DEMO-001': {
    productId: 'BRFN-DEMO-001',
    productName: 'Locally Grown Carrots',
    currentQuantity: 25,
    currentStatus: 'AVAILABLE',
    seasonStart: '2026-01-01',
    seasonEnd: '2026-12-31'
  }
};

function getProduct(productId) {
  const product = products[productId];
  return product ? { ...product } : null;
}

function listProducts() {
  return Object.values(products).map(product => ({ ...product }));
}

// Adds a product published by F1, or updates it if it is already in the
// catalogue. This is the hand-over point between F1 and F2: once a listing
// is published, F2 can load it, change its stock and sell it.
function addOrUpdateProduct(product) {
  products[product.productId] = {
    ...(products[product.productId] || {}),
    ...product
  };

  return getProduct(product.productId);
}

function saveProduct(productId, changes) {
  if (!products[productId]) {
    throw new Error(`Product not found: ${productId}`);
  }

  products[productId] = {
    ...products[productId],
    ...changes
  };

  return getProduct(productId);
}

module.exports = {
  addOrUpdateProduct,
  getProduct,
  listProducts,
  saveProduct
};
