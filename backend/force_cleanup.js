require('dotenv').config();
const supabase = require('./config/supabase');

(async () => {
  try {
    console.log('Starting diagnostic database reset...');

    // 1. Delete reviews
    console.log('Deleting all reviews...');
    const { error: revErr } = await supabase.from('reviews').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    if (revErr) console.error('Error deleting reviews:', revErr);

    // 2. Delete order items
    console.log('Deleting all order items...');
    const { error: itemErr } = await supabase.from('order_items').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    if (itemErr) console.error('Error deleting order items:', itemErr);

    // 3. Delete orders
    console.log('Deleting all orders...');
    const { error: ordErr } = await supabase.from('orders').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    if (ordErr) console.error('Error deleting orders:', ordErr);

    // 4. Delete products
    console.log('Deleting all products...');
    const { error: prodErr } = await supabase.from('products').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    if (prodErr) console.error('Error deleting products:', prodErr);

    // 5. Delete categories
    console.log('Deleting all categories...');
    const { error: catErr } = await supabase.from('categories').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    if (catErr) console.error('Error deleting categories:', catErr);

    console.log('Diagnostic database reset completed.');
    process.exit(0);
  } catch (err) {
    console.error('Diagnostic script exception:', err);
    process.exit(1);
  }
})();
