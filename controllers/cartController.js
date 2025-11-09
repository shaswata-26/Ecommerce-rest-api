const { Cart, CartItem, Product } = require('../models');

const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({
      where: { userId: req.user.id },
      include: [{
        model: CartItem,
        as: 'cartItems',
        include: [{
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'price', 'imageUrl', 'stock'],
        }],
      }],
    });

    if (!cart) {
      cart = await Cart.create({ userId: req.user.id });
      cart = await Cart.findByPk(cart.id, {
        include: [{
          model: CartItem,
          as: 'cartItems',
          include: [{
            model: Product,
            as: 'product',
            attributes: ['id', 'name', 'price', 'imageUrl', 'stock'],
          }],
        }],
      });
    }

    const total = cart.cartItems.reduce((sum, item) => {
      return sum + (item.priceAtTime * item.quantity);
    }, 0);

    res.json({
      ...cart.toJSON(),
      total,
    });
  } catch (error) {
    console.error('Error fetching cart:', error);
    res.status(500).json({ error: 'Server error while fetching cart' });
  }
};

const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    const product = await Product.findByPk(productId);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ error: 'Insufficient stock' });
    }

    let cart = await Cart.findOne({ where: { userId: req.user.id } });
    if (!cart) {
      cart = await Cart.create({ userId: req.user.id });
    }

    const existingCartItem = await CartItem.findOne({
      where: { cartId: cart.id, productId },
    });

    if (existingCartItem) {
      const newQuantity = existingCartItem.quantity + parseInt(quantity);
      if (product.stock < newQuantity) {
        return res.status(400).json({ error: 'Insufficient stock for requested quantity' });
      }
      existingCartItem.quantity = newQuantity;
      await existingCartItem.save();
    } else {
      await CartItem.create({
        cartId: cart.id,
        productId,
        quantity: parseInt(quantity),
        priceAtTime: product.price,
      });
    }

    const updatedCart = await Cart.findByPk(cart.id, {
      include: [{
        model: CartItem,
        as: 'cartItems',
        include: [{
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'price', 'imageUrl', 'stock'],
        }],
      }],
    });

    const total = updatedCart.cartItems.reduce((sum, item) => {
      return sum + (item.priceAtTime * item.quantity);
    }, 0);

    res.json({
      ...updatedCart.toJSON(),
      total,
    });
  } catch (error) {
    console.error('Error adding to cart:', error);
    res.status(500).json({ error: 'Server error while adding to cart' });
  }
};

const updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const { itemId } = req.params;

    const cartItem = await CartItem.findByPk(itemId, {
      include: [{
        model: Cart,
        as: 'cart',
        where: { userId: req.user.id },
      }, {
        model: Product,
        as: 'product',
      }],
    });

    if (!cartItem) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    if (cartItem.product.stock < quantity) {
      return res.status(400).json({ error: 'Insufficient stock' });
    }

    cartItem.quantity = parseInt(quantity);
    await cartItem.save();

    const cart = await Cart.findByPk(cartItem.cartId, {
      include: [{
        model: CartItem,
        as: 'cartItems',
        include: [{
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'price', 'imageUrl', 'stock'],
        }],
      }],
    });

    const total = cart.cartItems.reduce((sum, item) => {
      return sum + (item.priceAtTime * item.quantity);
    }, 0);

    res.json({
      ...cart.toJSON(),
      total,
    });
  } catch (error) {
    console.error('Error updating cart item:', error);
    res.status(500).json({ error: 'Server error while updating cart item' });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const { itemId } = req.params;

    const cartItem = await CartItem.findByPk(itemId, {
      include: [{
        model: Cart,
        as: 'cart',
        where: { userId: req.user.id },
      }],
    });

    if (!cartItem) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    await cartItem.destroy();

    const cart = await Cart.findByPk(cartItem.cartId, {
      include: [{
        model: CartItem,
        as: 'cartItems',
        include: [{
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'price', 'imageUrl', 'stock'],
        }],
      }],
    });

    const total = cart.cartItems.reduce((sum, item) => {
      return sum + (item.priceAtTime * item.quantity);
    }, 0);

    res.json({
      ...cart.toJSON(),
      total,
    });
  } catch (error) {
    console.error('Error removing from cart:', error);
    res.status(500).json({ error: 'Server error while removing from cart' });
  }
};

const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ where: { userId: req.user.id } });
    
    if (cart) {
      await CartItem.destroy({ where: { cartId: cart.id } });
    }

    const updatedCart = await Cart.findByPk(cart.id, {
      include: [{
        model: CartItem,
        as: 'cartItems',
        include: [{
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'price', 'imageUrl', 'stock'],
        }],
      }],
    });

    res.json({
      ...updatedCart.toJSON(),
      total: 0,
    });
  } catch (error) {
    console.error('Error clearing cart:', error);
    res.status(500).json({ error: 'Server error while clearing cart' });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
};