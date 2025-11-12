const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const database = require('./models/database');
const tablesRoutes = require('./routes/tables');
const recordsRoutes = require('./routes/records');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/tables', tablesRoutes);
app.use('/api', recordsRoutes);

app.get('/api/health', (req, res) => {
  res.json({ 
    success: true, 
    message: 'FileMakr API is running',
    timestamp: new Date().toISOString()
  });
});

app.use(notFound);
app.use(errorHandler);

async function startServer() {
  try {
    await database.initialize();
    
    app.listen(PORT, () => {
      console.log(`🚀 FileMakr API server running on port ${PORT}`);
      console.log(`📊 Database: SQLite`);
      console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
      console.log(`📡 API endpoints: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server...');
  try {
    await database.close();
    console.log('✅ Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error closing database:', error);
    process.exit(1);
  }
});

if (require.main === module) {
  startServer();
}

module.exports = app;