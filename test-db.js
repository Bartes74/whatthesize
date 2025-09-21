const { Pool } = require('pg');

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'sizevault',
  user: 'sizevault',
  password: 'sizevault_password',
  ssl: false
});

async function testConnection() {
  try {
    const client = await pool.connect();
    console.log('Connected to database successfully');
    
    const result = await client.query('SELECT version()');
    console.log('Database version:', result.rows[0].version);
    
    client.release();
  } catch (err) {
    console.error('Database connection failed:', err.message);
    console.error('Error code:', err.code);
  } finally {
    await pool.end();
  }
}

testConnection();