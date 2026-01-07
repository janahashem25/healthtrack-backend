const express = require('express');
const dotenv = require('dotenv');
const { testConnection } = require('./src/config/database');
const { errorHandler } = require('./src/utils/errorHandler');
const authRoutes = require('./src/routes/authRoutes');
const activityRoutes = require('./src/routes/activityRoutes');

dotenv.config();

// ============= ADD DEBUGGING CODE HERE =============
console.log('===========================================');
console.log('SERVER STARTING - ENVIRONMENT CHECK');
console.log('===========================================');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('PORT:', process.env.PORT);
console.log('JWT_SECRET exists:', !!process.env.JWT_SECRET);
console.log('JWT_EXPIRES_IN:', process.env.JWT_EXPIRES_IN);
console.log('DATABASE_URL exists:', !!process.env.DATABASE_URL);
console.log('DATABASE_URL length:', process.env.DATABASE_URL?.length || 0);

if (!process.env.DATABASE_URL) {
  console.error('\n❌❌❌ CRITICAL: DATABASE_URL IS MISSING! ❌❌❌\n');
  console.error('Looking for database-related env vars:');
  const dbVars = Object.keys(process.env).filter(k => 
    k.toLowerCase().includes('db') || 
    k.toLowerCase().includes('data') || 
    k.toLowerCase().includes('sql') || 
    k.toLowerCase().includes('pg') ||
    k.toLowerCase().includes('postgres')
  );
  console.error('Found:', dbVars.length > 0 ? dbVars : 'NONE');
  console.error('Total env vars available:', Object.keys(process.env).length);
  console.error('\nPlease add DATABASE_URL to Render Environment Variables!');
  process.exit(1);
} else {
  console.log('✅ DATABASE_URL found!');
  console.log('DATABASE_URL preview:', process.env.DATABASE_URL.substring(0, 50) + '...');
}
console.log('===========================================\n');
// ============= END DEBUGGING CODE =============

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Activity Management API is running',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      activities: '/api/activities'
    }
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/activities', activityRoutes);

app.all('*', (req, res) => {
  res.status(404).json({
    status: 'fail',
    message: `Can't find ${req.originalUrl} on this server!`
  });
});

app.use(errorHandler);

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await testConnection();
    
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

module.exports = app;