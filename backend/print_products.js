require('dotenv').config();
const supabase = require('./config/supabase');

(async () => {
  try {
    const { data: products, error } = await supabase.from('products').select('*');
    if (error) throw error;
    console.log('--- DATABASE PRODUCTS ---');
    products.forEach(p => {
      console.log(`Product ID: ${p.id} | Name: ${p.name} | Price: $${p.price} | Category: ${p.category}`);
    });
    console.log(`Total products: ${products.length}`);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
