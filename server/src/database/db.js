require('dotenv').config();

const { performance } = require('node:perf_hooks');
const { Pool } = require('pg');

const pool = new Pool(
    process.env.DATABASE_URL
        ? { connectionString: process.env.DATABASE_URL }
    : { database: process.env.PGDATABASE || 'community_donation_matcher' }
);

pool.on('error', (error) => {
    console.error('Unexpected PostgreSQL pool error:', error);
});

async function query(text, params) {
    const startedAt = performance.now();

    try {
        const result = await pool.query(text, params);
        const durationMs = performance.now() - startedAt;

        console.log(`PostgreSQL query completed in ${durationMs.toFixed(2)} ms`);

        return {
            rows: result.rows,
            durationMs,
            rowCount: result.rowCount,
        };
    } catch (error) {
        const durationMs = performance.now() - startedAt;
        console.error(`PostgreSQL query failed after ${durationMs.toFixed(2)} ms:`, error);
        throw error;
    }
}

module.exports = { query };