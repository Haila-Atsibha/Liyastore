require('dotenv').config();
const supabase = require('./config/supabase');

(async () => {
  try {
    const { data: orders, error } = await supabase.from('orders').select('*');
    if (error) throw error;
    console.log('--- DATABASE ORDERS ---');
    orders.forEach(o => {
      console.log(`Order ID: ${o.id} | Email: ${o.customer_email} | Amount: $${o.total_amount} | Status: ${o.status} | Date: ${o.created_at}`);
    });
    console.log(`Total orders: ${orders.length}`);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
