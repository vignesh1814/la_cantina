const express = require('express');
const helmet  = require('helmet');
const cors    = require('cors');
const { connectDB } = require('./config/db');
require('dotenv').config();

const authRoutes  = require('./routes/auth.routes');
const menuRoutes  = require('./routes/menu.routes');
const cartRoutes  = require('./routes/cart.routes');
const orderRoutes = require('./routes/orders.routes');
const adminRoutes = require('./routes/admin.routes');
const { errorHandler } = require('./middleware/error.middleware');

const app = express();
connectDB();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json());

// Health probe
app.get('/api/health', (_, res) => res.json({ ok: true }));

app.use('/api/auth',   authRoutes);
app.use('/api/menu',   menuRoutes);
app.use('/api/cart',   cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin',  adminRoutes);

app.use(errorHandler); // must be last

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server on port ${PORT}`));
