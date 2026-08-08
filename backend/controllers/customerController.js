const supabase = require('../config/supabase');
const { sendTelegramNotification, sendTelegramLowStockAlert } = require('../utils/telegram');

/**
 * Place a new order
 */
const createOrder = async (req, res) => {
  try {
    const { email } = req.user;
    const { items, paymentMethod, deliveryAddress, promoCode } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart items are required.' });
    }
    if (!deliveryAddress) {
      return res.status(400).json({ success: false, message: 'Delivery address is required.' });
    }

    // 1. Calculate total amount
    let totalAmount = 0;
    for (const item of items) {
      totalAmount += parseFloat(item.price) * parseInt(item.quantity);
    }

    // Apply promo code discount if applicable
    let appliedDiscount = 0;
    if (promoCode) {
      const upperPromo = promoCode.toUpperCase().trim();
      if (upperPromo === 'WELCOME10') {
        appliedDiscount = 0.10;
      } else if (upperPromo === 'SUMMER20') {
        appliedDiscount = 0.20;
      } else if (upperPromo === 'LIYA50') {
        appliedDiscount = 0.50;
      }
      totalAmount = totalAmount * (1 - appliedDiscount);
    }

    const deliveryAddressWithPromo = promoCode && appliedDiscount > 0
      ? `[Promo: ${promoCode.toUpperCase().trim()} (${appliedDiscount * 100}% Off)] ${deliveryAddress}`
      : deliveryAddress;

    // 2. Insert order
    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .insert([
        {
          customer_email: email,
          total_amount: totalAmount,
          status: 'pending',
          payment_method: paymentMethod || 'Credit Card',
          delivery_address: deliveryAddressWithPromo
        }
      ])
      .select()
      .single();

    if (orderErr) throw orderErr;

    // 3. Insert order items & adjust product stocks
    const orderItemsToInsert = [];
    for (const item of items) {
      orderItemsToInsert.push({
        order_id: order.id,
        product_id: item.productId || null,
        product_name: item.productName,
        quantity: parseInt(item.quantity),
        price: parseFloat(item.price)
      });

      // Update product stock if product_id exists
      if (item.productId) {
        const { data: prod } = await supabase
          .from('products')
          .select('stock_quantity')
          .eq('id', item.productId)
          .single();

        if (prod) {
          const newStock = Math.max(0, prod.stock_quantity - parseInt(item.quantity));
          await supabase
            .from('products')
            .update({ stock_quantity: newStock })
            .eq('id', item.productId);

          if (newStock < 5) {
            sendTelegramLowStockAlert(item.productName, newStock).catch(err => {
              console.error('Non-blocking Low stock Telegram notification error:', err.message);
            });
          }
        }
      }
    }

    const { error: itemsErr } = await supabase
      .from('order_items')
      .insert(orderItemsToInsert);

    if (itemsErr) throw itemsErr;

    // Send Telegram notification (non-blocking)
    sendTelegramNotification(order, orderItemsToInsert).catch(err => {
      console.error('Non-blocking Telegram notification error:', err.message);
    });

    return res.status(201).json({ success: true, message: 'Order placed successfully.', order });
  } catch (error) {
    console.error('CreateOrder error:', error);
    return res.status(500).json({ success: false, message: 'Failed to place order.' });
  }
};

/**
 * Fetch orders placed by the current user
 */
const getCustomerOrders = async (req, res) => {
  try {
    const { email } = req.user;

    const { data: orders, error } = await supabase
      .from('orders')
      .select('*')
      .eq('customer_email', email)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Fetch order items matching these orders
    if (orders.length === 0) {
      return res.status(200).json({ success: true, orders: [] });
    }

    const orderIds = orders.map(o => o.id);
    const { data: items, error: itemsError } = await supabase
      .from('order_items')
      .select('*')
      .in('order_id', orderIds);

    if (itemsError) throw itemsError;

    const ordersWithItems = orders.map(order => {
      return {
        ...order,
        items: items.filter(item => item.order_id === order.id)
      };
    });

    return res.status(200).json({ success: true, orders: ordersWithItems });
  } catch (error) {
    console.error('GetCustomerOrders error:', error);
    return res.status(500).json({ success: false, message: 'Failed to fetch your orders.' });
  }
};

/**
 * Submit a customer review for a product
 */
const createReview = async (req, res) => {
  try {
    const { email } = req.user;
    const { productId, productName, rating, comment } = req.body;

    if (!rating || !comment || !productName) {
      return res.status(400).json({ success: false, message: 'Rating, comment, and product name are required.' });
    }

    const { data: review, error } = await supabase
      .from('reviews')
      .insert([
        {
          product_id: productId || null,
          product_name: productName,
          customer_email: email,
          rating: parseInt(rating),
          comment: comment.trim()
        }
      ])
      .select()
      .single();

    if (error) throw error;

    return res.status(201).json({ success: true, message: 'Review submitted successfully.', review });
  } catch (error) {
    console.error('CreateReview error:', error);
    return res.status(500).json({ success: false, message: 'Failed to submit review.' });
  }
};

module.exports = {
  createOrder,
  getCustomerOrders,
  createReview
};
