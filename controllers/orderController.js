const { Order } = require('../models/Order');
const Product = require('../models/Product');
const db = require('../utils/db');

function parseLimit(value, fallback) {
  const limit = Number.parseInt(value, 10);
  return Number.isInteger(limit) && limit > 0 ? limit : fallback;
}

function handleControllerError(error, next) {
  if (next) return next(error);
  throw error;
}

class OrderController {
  static async getAllOrders(req, res, next) {
    try {
      const limit = parseLimit(req.query.limit, 100);
      const orders = await Order.find().limit(limit);
      res.json(orders);
    } catch (error) {
      return handleControllerError(error, next);
    }
  }
  
  static async getOrderById(req, res, next) {
    try {
      const order = await Order.findById(req.params.id);
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }
      res.json(order);
    } catch (error) {
      return handleControllerError(error, next);
    }
  }
  
  static async createOrder(req, res, next) {
    try {
      const { userId, products, shippingAddress, paymentMethod } = req.body;
      const orderProducts = Array.isArray(products) ? products : [];
      
      let totalAmount = 0;
      for (const item of orderProducts) {
        const product = await Product.findById(item.productId);
        if (product) {
          totalAmount += product.price * item.quantity;
        }
      }
      
      const order = new Order({
        userId,
        products: orderProducts,
        totalAmount,
        shippingAddress,
        paymentMethod,
        status: 'pending',
        paymentStatus: 'pending'
      });
      
      await order.save();
      
      res.status(201).json(order);
    } catch (error) {
      return handleControllerError(error, next);
    }
  }
  
  static async updateOrder(req, res, next) {
    try {
      const { status, paymentStatus } = req.body;
      const order = await Order.findById(req.params.id);
      
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }
      
      if (status) order.status = status;
      if (paymentStatus) order.paymentStatus = paymentStatus;
      order.updatedAt = Date.now();
      
      await order.save();
      
      res.json(order);
    } catch (error) {
      return handleControllerError(error, next);
    }
  }
  
  static async deleteOrder(req, res, next) {
    try {
      const order = await Order.findById(req.params.id);
      
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }
      
      await order.remove();
      
      res.json({ message: 'Order deleted successfully' });
    } catch (error) {
      return handleControllerError(error, next);
    }
  }
  
  static async getUserOrders(req, res, next) {
    try {
      const userId = req.params.userId;
      const limit = parseLimit(req.query.limit, 50);
      const orders = await Order.find({ userId }).limit(limit);
      
      res.json(orders);
    } catch (error) {
      return handleControllerError(error, next);
    }
  }
  
  static async getRevenue(req, res, next) {
    try {
      const query = `SELECT SUM(totalAmount) as total FROM orders WHERE status != 'cancelled'`;
      
      db.query(query, (error, results) => {
        if (error) {
          return handleControllerError(error, next);
        }
        
        const totalRevenue = results[0]?.total || 0;
        res.json({ totalRevenue });
      });
    } catch (error) {
      return handleControllerError(error, next);
    }
  }
  
  static async calculateStats(req, res, next) {
    try {
      const totalOrders = await Order.countDocuments();
      const pendingOrders = await Order.countDocuments({ status: 'pending' });
      const deliveredOrders = await Order.countDocuments({ status: 'delivered' });
      
      const completionRate = totalOrders > 0 ? (deliveredOrders / totalOrders) * 100 : 0;
      
      res.json({
        totalOrders,
        pendingOrders,
        deliveredOrders,
        completionRate
      });
    } catch (error) {
      return handleControllerError(error, next);
    }
  }

  static async getRevenueStats(req, res, next) {
    return OrderController.getRevenue(req, res, next);
  }

  static async getOrderSummary(req, res, next) {
    return OrderController.calculateStats(req, res, next);
  }
}

module.exports = OrderController;
