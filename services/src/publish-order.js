/**
 * BRFN Sprint 3 - Simulated order (F2 trigger T2)
 *
 * Publishes the "stock-reduced" message that the Use Case 2 order process
 * would send after checkout. F2's message start event "T2 Stock reduced
 * by an order" catches it and starts a new F2 instance.
 *
 * Usage (from services/):
 *   npm run order -- BRFN-DEMO-001 5
 *   npm run order -- BRFN-DEMO-001 40     (more than in stock: INVALID_STOCK path)
 */

require('dotenv').config();

const { Camunda8 } = require('@camunda8/sdk');

const [productId = 'BRFN-DEMO-001', quantityArg = '5'] = process.argv.slice(2);
const quantitySold = Number(quantityArg);

if (!Number.isSafeInteger(quantitySold) || quantitySold <= 0) {
  console.error('Quantity sold must be a whole number above 0.');
  process.exit(1);
}

const orderId = `ORD-${Date.now()}`;

async function main() {
  const zeebe = new Camunda8().getZeebeGrpcApiClient();

  // Message start events don't correlate, but Camunda still needs a key;
  // the order ID keeps each published order unique.
  await zeebe.publishMessage({
    name: 'g14-stock-reduced',
    correlationKey: orderId,
    timeToLive: 0,
    variables: { productId, quantitySold, orderId }
  });

  console.log(
    `[order] published g14-stock-reduced: ${orderId}, ` +
    `${quantitySold} x ${productId}`
  );

  await zeebe.close();
}

main().catch(err => {
  console.error(`[order] could not publish the message: ${err.message}`);
  process.exit(1);
});
