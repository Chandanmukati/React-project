const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.PG_USER || 'postgres',
    host: process.env.PG_HOST || 'localhost',
    database: process.env.PG_DATABASE || 'mental_health_pg_db',
    password: process.env.PG_PASSWORD || 'password',
    port: process.env.PG_PORT || 5432,
});

pool.on('error', (err, client) => {
    console.error('❌ Unexpected error on idle PostgreSQL client. Please ensure PostgreSQL is running.');
    // process.exit(-1); // Don't crash the server
});

// Helper function to query
const query = async (text, params) => {
    try {
        return await pool.query(text, params);
    } catch (err) {
        console.error('⚠️ PostgreSQL Query Failed:', err.message);
        throw err;
    }
};

module.exports = {
    query,
    pool
};
