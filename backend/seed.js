const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./config/db');
const Product = require('./models/Product');
const sampleProducts = require('./data/products');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

/**
 * Seed 8 sample products if the products collection is currently empty.
 */
async function seedProductsIfEmpty() {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(sampleProducts);
    console.log(`Seeded ${sampleProducts.length} sample products.`);
    return true;
  }
  return false;
}

/**
 * Reset and re-seed products when executed directly via `npm run seed`.
 */
async function runSeedCli() {
  try {
    await connectDB();
    await Product.deleteMany({});
    const inserted = await Product.insertMany(sampleProducts);
    console.log(`Successfully seeded ${inserted.length} products.`);
    process.exit(0);
  } catch (error) {
    console.error('Failed to seed products:', error.message);
    process.exit(1);
  }
}

if (require.main === module) {
  runSeedCli();
}

module.exports = { seedProductsIfEmpty };
