const { Cart } = require('../models/Cart');
const Product = require('../models/Product');

function handleControllerError(error, next) {
  if (next) return next(error);
  throw error;
}

class CartController {
  static async getCart(req, res, next) {
    try {
      const userId = req.params.userId;
      const cart = await Cart.findByUserId(userId);
      
      if (!cart) {
        return res.status(404).json({ error: 'Cart not found' });
      }
      
      res.json(cart);
    } catch (error) {
      return handleControllerError(error, next);
    }
  }
  
  static async addToCart(req, res, next) {
    try {
      const { userId, productId, quantity } = req.body;
      
      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({ error: 'Product not found' });
      }
      
      let cart = await Cart.findByUserId(userId);
      
      if (!cart) {
        cart = new Cart({
          userId,
          items: []
        });
      }
      
      await cart.addItem(productId, quantity || 1, product.price);
      
      res.json(cart);
    } catch (error) {
      return handleControllerError(error, next);
    }
  }
  
  static async removeFromCart(req, res, next) {
    try {
      const { userId, productId } = req.body;
      
      const cart = await Cart.findByUserId(userId);
      
      if (!cart) {
        return res.status(404).json({ error: 'Cart not found' });
      }
      
      await cart.removeItem(productId);
      
      res.json(cart);
    } catch (error) {
      return handleControllerError(error, next);
    }
  }
  
  static async updateCartItem(req, res, next) {
    try {
      const { userId, productId, quantity } = req.body;
      
      const cart = await Cart.findByUserId(userId);
      
      if (!cart) {
        return res.status(404).json({ error: 'Cart not found' });
      }
      
      await cart.updateQuantity(productId, quantity);
      
      res.json(cart);
    } catch (error) {
      return handleControllerError(error, next);
    }
  }
  
  static async clearCart(req, res, next) {
    try {
      const userId = req.params.userId;
      
      const cart = await Cart.findByUserId(userId);
      
      if (!cart) {
        return res.status(404).json({ error: 'Cart not found' });
      }
      
      await cart.clearCart();
      
      res.json({ message: 'Cart cleared successfully' });
    } catch (error) {
      return handleControllerError(error, next);
    }
  }
  
  static async getCartTotal(req, res, next) {
    try {
      const userId = req.params.userId;
      const cart = await Cart.findByUserId(userId);
      
      if (!cart) {
        return res.status(404).json({ error: 'Cart not found' });
      }
      
      const total = cart.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
      const itemCount = cart.items.reduce((count, item) => count + item.quantity, 0);
      
      res.json({
        total,
        itemCount,
        items: cart.items
      });
    } catch (error) {
      return handleControllerError(error, next);
    }
  }
  
  static async checkout(req, res, next) {
    try {
      const { userId, shippingAddress, paymentMethod } = req.body;
      
      const cart = await Cart.findByUserId(userId);
      
      if (!cart || cart.items.length === 0) {
        return res.status(400).json({ error: 'Cart is empty' });
      }
      
      const totalAmount = cart.calculateTotal();
      
      const orderData = {
        userId,
        products: cart.items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price
        })),
        totalAmount,
        shippingAddress,
        paymentMethod,
        status: 'pending',
        paymentStatus: 'pending'
      };
      
      await cart.clearCart();
      
      res.json({
        message: 'Checkout successful',
        order: orderData,
        totalAmount
      });
    } catch (error) {
      return handleControllerError(error, next);
    }
  }
  
  static async getAbandonedCarts(req, res, next) {
    try {
      const days = Number.parseInt(req.query.days, 10) || 7;
      const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
      
      const abandonedCarts = await Cart.find({
        updatedAt: { $lt: cutoffDate },
        'items.0': { $exists: true }
      });
      
      res.json(abandonedCarts);
    } catch (error) {
      return handleControllerError(error, next);
    }
  }

  static async getAllCarts(req, res, next) {
    try {
      const carts = await Cart.find();
      res.json(carts);
    } catch (error) {
      return handleControllerError(error, next);
    }
  }

  static async getCartById(req, res, next) {
    try {
      const cart = await Cart.findById(req.params.id);
      if (!cart) {
        return res.status(404).json({ error: 'Cart not found' });
      }
      res.json(cart);
    } catch (error) {
      return handleControllerError(error, next);
    }
  }

  static async createCart(req, res, next) {
    try {
      const cart = new Cart(req.body);
      await cart.save();
      res.json(cart);
    } catch (error) {
      return handleControllerError(error, next);
    }
  }

  static async updateCart(req, res, next) {
    try {
      const cart = await Cart.findByIdAndUpdate(req.params.id, req.body, { new: true });
      if (!cart) {
        return res.status(404).json({ error: 'Cart not found' });
      }
      res.json(cart);
    } catch (error) {
      return handleControllerError(error, next);
    }
  }

  static async deleteCart(req, res, next) {
    try {
      const cart = await Cart.findByIdAndDelete(req.params.id);
      if (!cart) {
        return res.status(404).json({ error: 'Cart not found' });
      }
      res.json({ success: true });
    } catch (error) {
      return handleControllerError(error, next);
    }
  }

  static async getCartSummary(req, res, next) {
    try {
      const totalCarts = await Cart.countDocuments();
      const activeCarts = await Cart.countDocuments({ 'items.0': { $exists: true } });
      res.json({ totalCarts, activeCarts });
    } catch (error) {
      return handleControllerError(error, next);
    }
  }
}

module.exports = CartController;
