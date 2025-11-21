const app = require('./app');
const db = require('./models');

const PORT = process.env.PORT || 5081;

async function start() {
  try {
    if (db && db.sequelize) {
      await db.sequelize.authenticate();
      console.log('DB connected via Sequelize.');
    }

    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
