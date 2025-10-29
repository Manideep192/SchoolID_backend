import express from 'express';
import dotenv from 'dotenv';
import checkEnv from './config/checkEnv.js';
import { initDb } from './lib/initDb.js';
import authRouter from './routes/auth.js';
import userRouter from './routes/users.js';
import bodyParser from 'body-parser';

dotenv.config();

// validate env
try {
  checkEnv();
} catch (err) {
  console.error('Environment check failed. Exiting.');
  process.exit(1);
}

const app = express();
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Mount routers
app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);

// health
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// start
const PORT = process.env.PORT || 4000;

(async () => {
  try {
    await initDb({ sync: false });
    app.listen(PORT, () => console.log(`Server listening on ${PORT}`));
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
})();
