import process from 'process';

const required = [
  'DB_HOST','DB_NAME','DB_USER',
  'JWT_SECRET'
];

export default function checkEnv() {
  const missing = required.filter(k => !process.env[k]);
  if (missing.length) {
    console.error('Missing required env vars:', missing.join(', '));
    throw new Error('Missing required environment variables: ' + missing.join(', '));
  }
  // optional warnings
  if (!process.env.ACCESS_TOKEN_SECRET) {
    console.warn('ACCESS_TOKEN_SECRET not set - falling back to JWT_SECRET');
  }
  if (!process.env.REFRESH_TOKEN_SECRET) {
    console.warn('REFRESH_TOKEN_SECRET not set - falling back to JWT_SECRET');
  }
}
