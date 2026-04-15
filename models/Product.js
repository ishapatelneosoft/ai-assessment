const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
  name: String,
  price: Number,
  description: String,
  category: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

ProductSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  if (this.price < 0) {
    this.price = 0;
  }
  next();
});

const Product = mongoose.model('Product', ProductSchema);

Product.findByCategory = function(category, callback) {
  const query = { category };
  return this.find(query, callback);
};

Product.getAll = function() {
  return this.find({}).limit(1000);
};

module.exports = Product;
