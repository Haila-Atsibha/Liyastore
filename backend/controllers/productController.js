const supabase = require('../config/supabase');

/**
 * Helper to ensure the 'products' storage bucket exists and is public
 */
const ensureBucket = async () => {
  try {
    await supabase.storage.createBucket('products', {
      public: true,
      allowedMimeTypes: ['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
    });
  } catch (err) {
    // Ignore error
  }
};

/**
 * Create a new product (Admin only)
 */
const createProduct = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. Admin privileges required.'
      });
    }

    const { name, price, image, description, category, stock_quantity } = req.body;

    if (!name || price === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Product name and price are required.'
      });
    }

    let imageUrl = null;

    if (image && image.includes(';base64,')) {
      await ensureBucket();

      const parts = image.split(';base64,');
      const mimeType = parts[0].split(':')[1];
      const base64Data = parts[1];
      const buffer = Buffer.from(base64Data, 'base64');
      const extension = mimeType.split('/')[1] || 'png';
      const fileName = `product-${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from('products')
        .upload(fileName, buffer, {
          contentType: mimeType,
          upsert: true
        });

      if (uploadError) {
        console.error('Supabase upload error:', uploadError);
        return res.status(500).json({
          success: false,
          message: 'Failed to upload product image to storage.'
        });
      }

      const { data: publicUrlData } = supabase.storage
        .from('products')
        .getPublicUrl(fileName);

      imageUrl = publicUrlData?.publicUrl || null;
    } else if (image) {
      imageUrl = image;
    }

    const { data: newProduct, error: insertError } = await supabase
      .from('products')
      .insert([
        {
          name: name.trim(),
          price: parseFloat(price),
          image_url: imageUrl,
          description: description ? description.trim() : null,
          category: category ? category.trim() : 'Uncategorized',
          stock_quantity: stock_quantity !== undefined ? parseInt(stock_quantity) : 0,
          status: 'active'
        }
      ])
      .select('*')
      .single();

    if (insertError) {
      console.error('Database insert product error:', insertError);
      return res.status(500).json({
        success: false,
        message: 'Failed to save product in database.'
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      product: newProduct
    });
  } catch (error) {
    console.error('CreateProduct error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

/**
 * Get all products (Authenticated users)
 */
const getProducts = async (req, res) => {
  try {
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching products:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve products.'
      });
    }

    return res.status(200).json({
      success: true,
      products
    });
  } catch (error) {
    console.error('GetProducts error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

/**
 * Update product details (Admin only)
 */
const updateProduct = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. Admin privileges required.'
      });
    }

    const { id } = req.params;
    const { name, price, image, description, category, stock_quantity, status } = req.body;
    let imageUrl = req.body.image_url;

    if (image && image.includes(';base64,')) {
      await ensureBucket();

      const parts = image.split(';base64,');
      const mimeType = parts[0].split(':')[1];
      const base64Data = parts[1];
      const buffer = Buffer.from(base64Data, 'base64');
      const extension = mimeType.split('/')[1] || 'png';
      const fileName = `product-${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from('products')
        .upload(fileName, buffer, {
          contentType: mimeType,
          upsert: true
        });

      if (!uploadError) {
        const { data: publicUrlData } = supabase.storage
          .from('products')
          .getPublicUrl(fileName);
        imageUrl = publicUrlData?.publicUrl || imageUrl;
      }
    }

    const { data: updatedProduct, error: updateError } = await supabase
      .from('products')
      .update({
        name: name ? name.trim() : undefined,
        price: price !== undefined ? parseFloat(price) : undefined,
        image_url: imageUrl,
        description: description !== undefined ? description.trim() : undefined,
        category: category !== undefined ? category.trim() : undefined,
        stock_quantity: stock_quantity !== undefined ? parseInt(stock_quantity) : undefined,
        status: status !== undefined ? status : undefined
      })
      .eq('id', id)
      .select('*')
      .single();

    if (updateError) {
      console.error('Update product error:', updateError);
      return res.status(500).json({
        success: false,
        message: 'Failed to update product.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      product: updatedProduct
    });
  } catch (error) {
    console.error('UpdateProduct error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

/**
 * Duplicate an existing product (Admin only)
 */
const duplicateProduct = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. Admin privileges required.'
      });
    }

    const { id } = req.params;

    // 1. Get source product
    const { data: sourceProduct, error: fetchError } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !sourceProduct) {
      return res.status(404).json({
        success: false,
        message: 'Source product not found.'
      });
    }

    // 2. Insert copy
    const { data: copyProduct, error: insertError } = await supabase
      .from('products')
      .insert([
        {
          name: `${sourceProduct.name} (Copy)`,
          price: sourceProduct.price,
          image_url: sourceProduct.image_url,
          description: sourceProduct.description,
          category: sourceProduct.category,
          stock_quantity: sourceProduct.stock_quantity,
          status: sourceProduct.status
        }
      ])
      .select('*')
      .single();

    if (insertError) {
      console.error('Duplicate product insert error:', insertError);
      return res.status(500).json({
        success: false,
        message: 'Failed to duplicate product.'
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Product duplicated successfully.',
      product: copyProduct
    });
  } catch (error) {
    console.error('DuplicateProduct error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

/**
 * Delete a product (Admin only)
 */
const deleteProduct = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. Admin privileges required.'
      });
    }

    const { id } = req.params;

    // 1. Delete associated reviews to prevent foreign key constraint violations
    await supabase.from('reviews').delete().eq('product_id', id);

    // 2. Delete associated order items to prevent foreign key constraint violations
    await supabase.from('order_items').delete().eq('product_id', id);

    const { data, error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      console.error('Error deleting product:', error);
      return res.status(500).json({
        success: false,
        message: 'Failed to delete product from database.'
      });
    }

    if (data && data.image_url) {
      try {
        const urlParts = data.image_url.split('/products/');
        if (urlParts.length > 1) {
          const fileName = urlParts[1];
          await supabase.storage.from('products').remove([fileName]);
        }
      } catch (storageErr) {
        console.error('Failed to clean up image from storage:', storageErr);
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Product deleted successfully.',
      deletedProduct: data
    });
  } catch (error) {
    console.error('DeleteProduct error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.'
    });
  }
};

module.exports = {
  createProduct,
  getProducts,
  updateProduct,
  duplicateProduct,
  deleteProduct
};
