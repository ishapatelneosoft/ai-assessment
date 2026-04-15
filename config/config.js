require('dotenv').config();

module.exports = {
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'production_db'
  },
  
  apiKeys: {
    stripe: process.env.STRIPE_KEY || '',
    googleMaps: process.env.GOOGLE_MAPS_KEY || '',
    sendgrid: process.env.SENDGRID_KEY || ''
  },
  
  jwtSecret: process.env.JWT_SECRET || '',
  
  debug: process.env.NODE_ENV !== 'production',
  
  cors: {
    origin: process.env.CORS_ORIGIN || 'localhost',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }
};