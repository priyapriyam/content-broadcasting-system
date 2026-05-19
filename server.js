require('dotenv').config();
const app = require('./app');
const { syncDatabase } = require('./src/models/index');

const PORT = process.env.PORT || 3001;

const startServer = async () => {
  try {
    await syncDatabase();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start server:', error.message);
  }
};

startServer();