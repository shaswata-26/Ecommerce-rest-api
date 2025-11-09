const { Order, OrderItem, Product, User, Cart, CartItem } = require('../models');
const { Op } = require('sequelize');

const createOrder = async (req, res) => {
  const transaction = await require('../models').sequelize.transaction();
  
  try {
    const userId = req.user.id;

    const cart = await Cart.findOne({
      where: { userId },
      include: [{
        model: CartItem,
        as: 'cartItems',
        include: [{
          model: Product,
          as: 'product',
        }],
      }],
      transaction,
    });

    if (!cart || !cart.cartItems || cart.cartItems.length === 0) {
      await transaction.rollback();
      return res.status(400).json({ error: 'Cart is empty' });
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const cartItem of cart.cartItems) {
      const product = cartItem.product;
      
      if (product.stock < cartItem.quantity) {
        await transaction.rollback();
        return res.status(400).json({ 
          error: `Insufficient stock for ${product.name}` 
        });
      }

      totalAmount += cartItem.priceAtTime * cartItem.quantity;
      
      orderItems.push({
        productId: product.id,
        quantity: cartItem.quantity,
        priceAtTime: cartItem.priceAtTime,
        productName: product.name,
      });

      await Product.update(
        { stock: product.stock - cartItem.quantity },
        { where: { id: product.id }, transaction }
      );
    }

    const order = await Order.create({
      userId,
      totalAmount,
      status: 'pending',
    }, { transaction });

    for (const item of orderItems) {
      await OrderItem.create({
        ...item,
        orderId: order.id,
      }, { transaction });
    }

    await CartItem.destroy({
      where: { cartId: cart.id },
      transaction,
    });

    await transaction.commit();

    const completeOrder = await Order.findByPk(order.id, {
      include: [{
        model: OrderItem,
        as: 'orderItems',
        include: [{
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'imageUrl'],
        }],
      }],
    });

    res.status(201).json(completeOrder);
  } catch (error) {
    await transaction.rollback();
    console.error('Error creating order:', error);
    res.status(500).json({ error: 'Server error while creating order' });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const orders = await Order.findAndCountAll({
      where: { userId },
      include: [{
        model: OrderItem,
        as: 'orderItems',
        include: [{
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'imageUrl'],
        }],
      }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    res.json({
      orders: orders.rows,
      totalCount: orders.count,
      totalPages: Math.ceil(orders.count / limit),
      currentPage: parseInt(page),
    });
  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({ error: 'Server error while fetching orders' });
  }
};

const getOrderById = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const order = await Order.findOne({
      where: { 
        id,
        [Op.or]: [
          { userId },
          { '$user.role$': 'admin' }
        ]
      },
      include: [
        {
          model: OrderItem,
          as: 'orderItems',
          include: [{
            model: Product,
            as: 'product',
            attributes: ['id', 'name', 'imageUrl'],
          }],
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email'],
        }
      ],
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ error: 'Server error while fetching order' });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    if (status) {
      where.status = status;
    }

    const orders = await Order.findAndCountAll({
      where,
      include: [
        {
          model: OrderItem,
          as: 'orderItems',
          include: [{
            model: Product,
            as: 'product',
            attributes: ['id', 'name', 'imageUrl'],
          }],
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email'],
        }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    res.json({
      orders: orders.rows,
      totalCount: orders.count,
      totalPages: Math.ceil(orders.count / limit),
      currentPage: parseInt(page),
    });
  } catch (error) {
    console.error('Error fetching all orders:', error);
    res.status(500).json({ error: 'Server error while fetching orders' });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        error: 'Invalid status. Must be one of: ' + validStatuses.join(', ') 
      });
    }

    const order = await Order.findByPk(id);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    await order.update({ status });

    const updatedOrder = await Order.findByPk(id, {
      include: [
        {
          model: OrderItem,
          as: 'orderItems',
          include: [{
            model: Product,
            as: 'product',
            attributes: ['id', 'name', 'imageUrl'],
          }],
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email'],
        }
      ],
    });

    res.json(updatedOrder);
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ error: 'Server error while updating order status' });
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
};