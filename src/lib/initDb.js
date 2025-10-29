import { sequelize } from './db.js';

export async function initDb({ sync = false } = {}) {
  try {
    await sequelize.authenticate();
    console.log('Database connection has been established successfully.');
    if (sync) {
      await sequelize.sync({ alter: true });
      console.log('Database synced (alter:true).');
    }
  } catch (err) {
    console.error('Unable to connect to the database:', err);
    throw err;
  }
}
