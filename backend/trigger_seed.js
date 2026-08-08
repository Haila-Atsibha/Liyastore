require('dotenv').config();
const { performSystemSeeding } = require('./seed');

(async () => {
  try {
    console.log('Running dev seed of products, categories, orders and reviews...');
    await performSystemSeeding();
    console.log('Dev seed completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding trigger error:', err);
    process.exit(1);
  }
})();
