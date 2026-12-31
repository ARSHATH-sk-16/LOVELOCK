
const { Pool } = require('pg');

const databaseUrl = process.env.DATABASE_URL;

const pool = new Pool(
  databaseUrl
    ? {
        connectionString: databaseUrl,
        ssl:
          process.env.DB_SSL === 'true'
            ? { rejectUnauthorized: false }
            : undefined,
      }
    : {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
      }
);

pool.on('connect', () => {
  console.log('LOVELOCK database connected successfully ❤️');
});

pool.on('error', (error) => {
  console.error('Unexpected database error:', error.message);
});

module.exports = pool;
