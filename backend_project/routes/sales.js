const express = require('express');
const router = express.Router();
const Sale = require('../models/Sale');
const Customer = require('../models/Customer');
const Product = require('../models/Product');

router.get('/', async (req, res) => {
  try {
    const { q } = req.query;
    let filter = {};
    if (q) {
      const customers = await Customer.find({
        $or: [
          { firstName: new RegExp(q, 'i') },
          { lastName: new RegExp(q, 'i') }
        ]
      }).select('_id');
      filter = { customer: { $in: customers.map(c => c._id) } };
    }
    const sales = await Sale.find(filter)
      .populate('customer')
      .populate('items.product')
      .sort({ saleDate: -1 });
    res.json(sales);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/report', async (req, res) => {
  try {
    const { start, end } = req.query;
    const filter = {};
    if (start || end) {
      filter.saleDate = {};
      if (start) filter.saleDate.$gte = new Date(start);
      if (end) filter.saleDate.$lte = new Date(end);
    }

    const sales = await Sale.find(filter)
      .populate('customer')
      .populate('items.product')
      .sort({ saleDate: -1 });

    const totalSales = sales.length;
    const totalRevenue = sales.reduce((sum, s) => sum + s.totalAmount, 0);
    const avgSaleValue = totalSales > 0 ? totalRevenue / totalSales : 0;

    const productSales = {};
    for (const sale of sales) {
      for (const item of sale.items) {
        const id = item.product?._id || item.product;
        if (!productSales[id]) {
          productSales[id] = {
            name: item.product?.productName || 'Unknown',
            totalQty: 0,
            totalRevenue: 0
          };
        }
        productSales[id].totalQty += item.quantity;
        productSales[id].totalRevenue += item.quantity * item.unitPrice;
      }
    }
    const topProducts = Object.values(productSales).sort((a, b) => b.totalRevenue - a.totalRevenue).slice(0, 10);

    const customerMap = {};
    for (const sale of sales) {
      const id = sale.customer?._id;
      if (!id) continue;
      if (!customerMap[id]) {
        customerMap[id] = {
          name: `${sale.customer.firstName} ${sale.customer.lastName}`,
          saleCount: 0,
          totalSpent: 0
        };
      }
      customerMap[id].saleCount++;
      customerMap[id].totalSpent += sale.totalAmount;
    }
    const topCustomers = Object.values(customerMap).sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 10);

    res.json({ totalSales, totalRevenue, avgSaleValue, topProducts, topCustomers, sales });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/add', async (req, res) => {
  try {
    const customers = await Customer.find().sort({ lastName: 1 });
    const products = await Product.find({ quantity: { $gt: 0 } }).sort({ productName: 1 });
    res.json({ customers, products });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { customer, saleDate, items } = req.body;

    if (!items || !items.length) return res.status(400).json({ error: 'Add at least one product.' });
    if (!customer) return res.status(400).json({ error: 'Select a customer.' });

    let totalAmount = 0;
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) return res.status(400).json({ error: `Product not found.` });
      if (product.quantity < item.quantity) {
        return res.status(400).json({ error: `Insufficient stock for ${product.productName}. Available: ${product.quantity}` });
      }
      if (item.quantity < 1) return res.status(400).json({ error: 'Quantity must be at least 1.' });
      item.unitPrice = product.price;
      totalAmount += product.price * item.quantity;
    }

    for (const item of items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { quantity: -item.quantity } });
    }

    const count = await Sale.countDocuments();
    const saleNumber = `SALE-${String(count + 1).padStart(4, '0')}`;

    const sale = await Sale.create({ saleNumber, customer, saleDate: saleDate || Date.now(), items, totalAmount });
    res.status(201).json(sale);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id).populate('customer').populate('items.product');
    if (!sale) return res.status(404).json({ error: 'Sale not found' });
    res.json(sale);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) return res.status(404).json({ error: 'Sale not found' });
    for (const item of sale.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { quantity: item.quantity } });
    }
    await Sale.findByIdAndDelete(req.params.id);
    res.json({ message: 'Sale deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
