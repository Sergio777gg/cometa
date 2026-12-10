import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';

export interface SqlConnection {
  query<T extends QueryResultRow>(sql: string, values?: unknown[]): Promise<QueryResult<T>>;
}

export function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error('Configura DATABASE_URL para conectar PostgreSQL.');
  return new Pool({ connectionString, connectionTimeoutMillis: 5000 });
}

export async function transaction<T>(
  pool: Pool,
  work: (client: PoolClient) => Promise<T>,
  readOnly = false,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query(readOnly ? 'BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY' : 'BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

@Injectable()
export class Database implements OnModuleDestroy {
  private readonly pool = createPool();

  constructor() {
    const logger = new Logger(Database.name);
    this.pool.on('error', (error) => logger.error(error.message));
  }

  query<T extends QueryResultRow>(sql: string, values?: unknown[]) {
    return this.pool.query<T>(sql, values);
  }

  transaction<T>(work: (client: PoolClient) => Promise<T>, readOnly = false) {
    return transaction(this.pool, work, readOnly);
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}
