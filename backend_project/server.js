const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { auth } = require('./middleware/auth');

const app = express();

connectDB();

app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));

app.use('/api/customers', auth, require('./routes/customers'));
app.use('/api/products', auth, require('./routes/products'));
app.use('/api/sales', auth, require('./routes/sales'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});
