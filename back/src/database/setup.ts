import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { hashPassword } from '../auth/password';
import { createPool, transaction } from './database';

const readSql = (name: string) => readFile(join(__dirname, '../../database', name), 'utf8');

async function setup() {
  const command = process.argv[2];
  if (command !== 'migrate' && command !== 'seed') throw new Error('Usa db:migrate o db:seed.');
  const pool = createPool();

  try {
    await transaction(pool, async (client) => {
      await client.query('SELECT pg_advisory_xact_lock(462106152)');
      await client.query('CREATE TABLE IF NOT EXISTS app_migrations (name text PRIMARY KEY)');
      const { rows } = await client.query<{ name: string }>('SELECT name FROM app_migrations');
      const applied = new Set(rows.map(({ name }) => name));

      if (command === 'migrate' && !applied.has('001-schema')) {
        await client.query(await readSql('001-schema.sql'));
        await client.query("INSERT INTO app_migrations VALUES ('001-schema')");
      }

      if (command === 'seed' && !applied.has('seed')) {
        if (!applied.has('001-schema')) throw new Error('Ejecuta db:migrate primero.');
        const password = process.env.SEED_PASSWORD;
        if (!password || password.length < 12 || password.length > 128) {
          throw new Error('Configura SEED_PASSWORD con 12 a 128 caracteres para las cuentas de prueba.');
        }
        const hashes = await Promise.all(Array.from({ length: 5 }, () => hashPassword(password)));
        await client.query(await readSql('seed.sql'), hashes);
        await client.query(await readSql('seed-workspace.sql'));
        await client.query("INSERT INTO app_migrations VALUES ('seed')");
      }
    });
    console.log(command === 'migrate' ? 'Esquema listo.' : 'Datos iniciales listos.');
  } finally {
    await pool.end();
  }
}

setup().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
