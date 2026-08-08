require('dotenv').config();
const supabase = require('./config/supabase');

const seedStoreIfNeeded = async () => {
  try {
    // 1. Check if we need to purge old beauty-only mock data
    const { data: existingCats } = await supabase.from('categories').select('name');
    const catNames = (existingCats || []).map(c => c.name);
    
    // Purge if we only have beauty categories, or if we are missing Electronics
    const hasOnlyBeautyCategories = catNames.length > 0 && catNames.every(name => ['Skincare', 'Makeup', 'Haircare', 'Fragrance'].includes(name));
    const isMissingNewCategories = !catNames.includes('Electronics') || catNames.length < 10;
    const shouldReSeed = catNames.length === 0 || hasOnlyBeautyCategories || isMissingNewCategories;

    if (shouldReSeed) {
      console.log('Purging old beauty store data to seed the new general Liya\'s Store catalog...');
      await supabase.from('reviews').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('order_items').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('orders').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('products').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('categories').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    }

    // 2. Add the 17 new general categories
    const { data: currentCats } = await supabase.from('categories').select('*');
    let categoriesList = currentCats || [];
    if (categoriesList.length === 0) {
      const { data: newCats } = await supabase.from('categories').insert([
        { name: 'Electronics', description: 'Headphones, speakers, smart watches, and smart devices' },
        { name: 'Phones & Accessories', description: 'Smartphones, cases, chargers, and screen protectors' },
        { name: 'Fashion', description: 'Jackets, shirts, dresses, trousers, and premium apparel' },
        { name: 'Shoes', description: 'Running sneakers, formal shoes, boots, and casual footwear' },
        { name: 'Bags', description: 'Backpacks, leather crossbody bags, luggage, and purses' },
        { name: 'Beauty & Personal Care', description: 'Organic skincare, lotions, bodywash, and wellness items' },
        { name: 'Home & Kitchen', description: 'Smart cookers, blenders, kitchenware, and decorations' },
        { name: 'Grocery', description: 'Coffee beans, snacks, organic staples, and tea powders' },
        { name: 'Baby Products', description: 'Baby blankets, clothes, skin-friendly wipes, and nursery items' },
        { name: 'Health', description: 'Vitamins, supplements, first aid supplies, and massage tools' },
        { name: 'Sports', description: 'Insulated gym bottles, yoga mats, resistance bands, and gear' },
        { name: 'Books', description: 'Fiction, self-improvement, textbooks, and reading accessories' },
        { name: 'Office Supplies', description: 'Gaming keyboards, desk pads, notebooks, and writing tools' },
        { name: 'Automotive', description: 'Car chargers, air fresheners, cleaning kits, and accessories' },
        { name: 'Pet Supplies', description: 'Dog collars, pet bowls, chew toys, and grooming products' },
        { name: 'Toys', description: 'Plush stuffed animals, puzzles, action figures, and board games' },
        { name: 'Gifts', description: 'Gift mugs, essential oil sets, scented candles, and novelty items' }
      ]).select();
      categoriesList = newCats || [];
    }

    // 3. Insert diverse set of products containing variant definitions in description
    const { data: currentProds } = await supabase.from('products').select('*');
    let productsList = currentProds || [];
    if (productsList.length === 0) {
      const { data: newProds } = await supabase.from('products').insert([
        {
          name: 'iPhone 15 Pro Max',
          price: 1199.99,
          description: 'Experience the power of titanium, advanced camera systems, and superfast processing.\n\n---\n[{"name":"Storage","options":["256GB","512GB","1TB"]},{"name":"Color","options":["Titanium Black","Titanium Blue","Titanium Silver"]}]',
          category: 'Phones & Accessories',
          stock_quantity: 12,
          image_url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
          status: 'active'
        },
        {
          name: 'Wireless Noise-Cancelling Headphones',
          price: 299.99,
          description: 'Immerse yourself in premium audio with advanced active noise cancellation and 40-hour battery life.\n\n---\n[{"name":"Color","options":["Carbon Black","Ice White","Cobalt Blue"]}]',
          category: 'Electronics',
          stock_quantity: 25,
          image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
          status: 'active'
        },
        {
          name: 'Classic Leather Jacket',
          price: 149.50,
          description: 'Timeless genuine leather jacket designed for comfort and rugged elegance.\n\n---\n[{"name":"Size","options":["S","M","L","XL"]},{"name":"Color","options":["Midnight Black","Dark Chestnut"]}]',
          category: 'Fashion',
          stock_quantity: 15,
          image_url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80',
          status: 'active'
        },
        {
          name: 'Retro Running Sneakers',
          price: 89.99,
          description: 'Lightweight and breathable design for maximum daily comfort.\n\n---\n[{"name":"Size","options":["8","9","10","11"]},{"name":"Color","options":["Neon Orange","Slate Gray"]}]',
          category: 'Shoes',
          stock_quantity: 30,
          image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
          status: 'active'
        },
        {
          name: 'Sleek Leather Crossbody Bag',
          price: 110.00,
          description: 'Handcrafted from premium full-grain leather, featuring secure zippers and adjustable strap.\n\n---\n[{"name":"Color","options":["Tan","Tuscan Red","Black Noir"]}]',
          category: 'Bags',
          stock_quantity: 18,
          image_url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80',
          status: 'active'
        },
        {
          name: 'Organic Hydrating Aloe Serum',
          price: 24.00,
          description: 'Nourish your skin naturally with certified organic aloe extract and hyaluronic acid.\n\n---\n[{"name":"Volume","options":["50ml","100ml"]}]',
          category: 'Beauty & Personal Care',
          stock_quantity: 45,
          image_url: 'https://images.unsplash.com/photo-1608248597481-496100c8c836?auto=format&fit=crop&w=600&q=80',
          status: 'active'
        },
        {
          name: 'Smart Multi-Cooker Instant Pot',
          price: 129.99,
          description: 'Your all-in-one kitchen assistant: pressure cook, slow cook, sauté, steam, and warm.\n\n---\n[{"name":"Size","options":["6-Quart","8-Quart"]}]',
          category: 'Home & Kitchen',
          stock_quantity: 20,
          image_url: 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=600&q=80',
          status: 'active'
        },
        {
          name: 'Premium Arabica Coffee Beans',
          price: 18.50,
          description: 'Single-origin medium roast whole beans with rich hints of dark chocolate and citrus.',
          category: 'Grocery',
          stock_quantity: 50,
          image_url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
          status: 'active'
        },
        {
          name: 'Organic Baby Cotton Swaddles',
          price: 35.00,
          description: 'Pack of 3 ultra-soft, breathable organic cotton swaddles designed for delicate skin.',
          category: 'Baby Products',
          stock_quantity: 40,
          image_url: 'https://images.unsplash.com/photo-1522850959076-58d7c0d7c130?auto=format&fit=crop&w=600&q=80',
          status: 'active'
        },
        {
          name: 'Stainless Steel Gym Flask',
          price: 26.99,
          description: 'Keep your beverages ice cold for up to 24 hours or steaming hot for 12 hours.\n\n---\n[{"name":"Color","options":["Matte Black","Teal Glow","Burgundy"]}]',
          category: 'Sports',
          stock_quantity: 60,
          image_url: 'https://images.unsplash.com/photo-1522010612709-0d11620c324e?auto=format&fit=crop&w=600&q=80',
          status: 'active'
        },
        {
          name: 'The Creative Thinking Habit',
          price: 15.99,
          description: 'Unlock your inner potential with research-backed strategies and exercises.',
          category: 'Books',
          stock_quantity: 80,
          image_url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80',
          status: 'active'
        },
        {
          name: 'Mechanical Gaming Keyboard',
          price: 75.00,
          description: 'Tactile blue switches, customizable RGB backlighting, and heavy-duty build.\n\n---\n[{"name":"Switches","options":["Blue Tactile","Red Linear"]}]',
          category: 'Office Supplies',
          stock_quantity: 22,
          image_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
          status: 'active'
        },
        {
          name: 'Eco-Friendly Bamboo Dental Floss',
          price: 5.99,
          description: '100% biodegradable bamboo fiber dental floss coated with natural candelilla wax and fresh peppermint oil.\n\n---\n[{"name":"Pack Size","options":["Single Pack","3-Pack"]}]',
          category: 'Beauty & Personal Care',
          stock_quantity: 150,
          image_url: 'https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?auto=format&fit=crop&w=600&q=80',
          status: 'active'
        }
      ]).select();
      productsList = newProds || [];
    }

    return { categories: categoriesList, products: productsList };
  } catch (err) {
    console.error('Store seeding error:', err);
    return { categories: [], products: [] };
  }
};

const seedOrdersIfNeeded = async (products) => {
  try {
    const { count } = await supabase.from('orders').select('*', { count: 'exact', head: true });
    if (count > 0) return;

    if (!products || products.length === 0) return;

    const emails = ['daniel.smith@liyasstore.com', 'lisa.jones@example.com', 'robert.taylor@my-mail.org', 'helen.carter@generic-shop.net'];
    const methods = ['Credit Card', 'PayPal', 'Chapa', 'Cash on Delivery'];
    const addresses = ['Bole, Block 4B, Addis Ababa', 'Arada Plaza, Suite 10, Addis Ababa', '789 Main St, Portland OR', '10 Downing St, London'];
    const statuses = ['completed', 'pending', 'cancelled', 'completed', 'completed'];

    for (let i = 0; i < 12; i++) {
      const daysAgo = Math.floor(Math.random() * 30);
      const date = new Date();
      date.setDate(date.getDate() - daysAgo);

      const customer_email = emails[i % emails.length];
      const payment_method = methods[i % methods.length];
      const delivery_address = addresses[i % addresses.length];
      const status = statuses[i % statuses.length];

      const p1 = products[i % products.length];
      const p2 = products[(i + 1) % products.length];
      const qty1 = Math.floor(Math.random() * 2) + 1;
      const qty2 = 1;

      const total_amount = (p1.price * qty1) + (i % 2 === 0 ? p2.price * qty2 : 0);

      const { data: order, error: orderErr } = await supabase
        .from('orders')
        .insert([
          {
            customer_email,
            total_amount,
            status,
            payment_method,
            delivery_address,
            created_at: date.toISOString()
          }
        ])
        .select()
        .single();

      if (!orderErr && order) {
        const items = [
          {
            order_id: order.id,
            product_id: p1.id,
            product_name: p1.name + ' (Color: Carbon Black)',
            quantity: qty1,
            price: p1.price
          }
        ];
        if (i % 2 === 0) {
          items.push({
            order_id: order.id,
            product_id: p2.id,
            product_name: p2.name,
            quantity: qty2,
            price: p2.price
          });
        }
        await supabase.from('order_items').insert(items);
      }
    }
  } catch (err) {
    console.error('Order seeding error:', err);
  }
};

const seedReviewsIfNeeded = async (products) => {
  try {
    const { count } = await supabase.from('reviews').select('*', { count: 'exact', head: true });
    if (count > 0) return;

    if (!products || products.length === 0) return;

    const mockReviews = [];
    if (products[0]) {
      mockReviews.push({
        product_name: products[0].name,
        product_id: products[0].id,
        customer_email: 'daniel.smith@liyasstore.com',
        rating: 5,
        comment: 'Absolutely amazing phone. The titanium finish looks and feels so premium. Battery lasts all day!',
        created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
      });
      mockReviews.push({
        product_name: products[0].name,
        product_id: products[0].id,
        customer_email: 'lisa.jones@example.com',
        rating: 4,
        comment: 'Really fast processing, dynamic island is neat. A bit heavy but definitely worth it.',
        created_at: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString()
      });
    }

    const index1 = products.length > 1 ? 1 : 0;
    if (products[index1]) {
      mockReviews.push({
        product_name: products[index1].name,
        product_id: products[index1].id,
        customer_email: 'robert.taylor@my-mail.org',
        rating: 5,
        comment: 'Best active noise cancellation on the market. Clear highs and nice bass. Highly recommend!',
        created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      });
    }

    const index2 = products.length > 2 ? 2 : 0;
    if (products[index2]) {
      mockReviews.push({
        product_name: products[index2].name,
        product_id: products[index2].id,
        customer_email: 'helen.carter@generic-shop.net',
        rating: 4,
        comment: 'High quality leather, fits perfectly. Kept me warm and looks fantastic.',
        created_at: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString()
      });
    }

    if (mockReviews.length > 0) {
      await supabase.from('reviews').insert(mockReviews);
    }
  } catch (err) {
    console.error('Review seeding error:', err);
  }
};

const performSystemSeeding = async () => {
  const { products } = await seedStoreIfNeeded();
  if (products && products.length > 0) {
    await seedOrdersIfNeeded(products);
    await seedReviewsIfNeeded(products);
  }
};

module.exports = { performSystemSeeding };
