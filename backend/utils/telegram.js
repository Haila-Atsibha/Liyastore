/**
 * Sends a message notification to a Telegram Chat using a Bot Token.
 * Reads environment variables TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID.
 */
const sendTelegramNotification = async (order, items) => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  
  if (!token || !chatId) {
    console.log('[Telegram Bot] Notification skipped (missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID).');
    return;
  }

  const itemsText = items.map(item => `• ${item.product_name} (x${item.quantity}) - $${item.price.toFixed(2)}`).join('\n');
  
  const message = `🛍️ *New Order Placed!*\n\n` +
                  `*Order ID:* \`${order.id}\`\n` +
                  `*Customer:* ${order.customer_email}\n` +
                  `*Payment:* ${order.payment_method}\n` +
                  `*Address:* ${order.delivery_address}\n\n` +
                  `*Items Ordered:*\n${itemsText}\n\n` +
                  `*Total Amount:* $${order.total_amount.toFixed(2)}`;

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'Markdown'
      })
    });
    
    if (!response.ok) {
      const errBody = await response.text();
      console.error('[Telegram Bot] API error:', errBody);
    } else {
      console.log('[Telegram Bot] Notification sent successfully!');
    }
  } catch (err) {
    console.error('[Telegram Bot] Error sending Telegram message:', err.message);
  }
};

const sendTelegramLowStockAlert = async (productName, remainingStock) => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  
  if (!token || !chatId) {
    console.log('[Telegram Bot] Low Stock Notification skipped (missing credentials).');
    return;
  }

  const message = `⚠️ *Low Stock Alert!*\n\nThe item *${productName}* only has *${remainingStock}* units remaining.`;

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'Markdown'
      })
    });
    
    if (!response.ok) {
      const errBody = await response.text();
      console.error('[Telegram Bot] Low Stock API error:', errBody);
    } else {
      console.log('[Telegram Bot] Low Stock Alert sent successfully!');
    }
  } catch (err) {
    console.error('[Telegram Bot] Error sending low stock alert:', err.message);
  }
};

module.exports = { sendTelegramNotification, sendTelegramLowStockAlert };
