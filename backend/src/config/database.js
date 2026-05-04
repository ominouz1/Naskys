import oracledb from 'oracledb';
import dotenv from 'dotenv';

dotenv.config();

// Oracle Thick/Thin mode configuration
const initializeOracleClient = async () => {
  try {
    // Using Thin mode (no client library required)
    oracledb.initOracleClient({ configDir: process.env.ORACLE_CONFIG_DIR || undefined });
  } catch (err) {
    console.log('Note: OracleDB client initialization - ensure Oracle Instant Client is installed for Thick mode');
  }
};

// Initialize connection pool
let pool = null;

export const initializePool = async () => {
  try {
    pool = await oracledb.createPool({
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      connectString: process.env.DB_CONNECT_STRING,
      poolMin: 2,
      poolMax: 10,
      poolIncrement: 1,
    });
    console.log('Oracle Connection Pool initialized successfully');
    return pool;
  } catch (error) {
    console.error('Error initializing Oracle pool:', error);
    process.exit(1);
  }
};

export const getConnection = async () => {
  if (!pool) {
    await initializePool();
  }
  try {
    const conn = await pool.getConnection();
    return conn;
  } catch (error) {
    console.error('Error getting connection from pool:', error);
    throw error;
  }
};

export const closePool = async () => {
  if (pool) {
    try {
      await pool.close();
      console.log('Connection pool closed');
    } catch (error) {
      console.error('Error closing pool:', error);
    }
  }
};

export const executeQuery = async (query, binds = [], options = {}) => {
  const conn = await getConnection();
  try {
    const result = await conn.execute(query, binds, {
      autoCommit: true,
      ...options,
    });
    return result;
  } finally {
    if (conn) {
      try {
        await conn.close();
      } catch (err) {
        console.error('Error closing connection:', err);
      }
    }
  }
};

export default {
  initializeOracleClient,
  initializePool,
  getConnection,
  closePool,
  executeQuery,
};
