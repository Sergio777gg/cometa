const { readFileSync } = require('node:fs');
const { join, resolve } = require('node:path');

function namedQuery(name, id) {
  const source = readFileSync(join(__dirname, 'consultas-postgresql.sql'), 'utf8');
  const sections = source.split(/^-- consulta ([a-z]+)[ \t]*$/m);
  const index = sections.findIndex((section, i) => i % 2 === 1 && section === name);
  if (index < 0) {
    const names = sections.filter((_, i) => i % 2 === 1);
    throw new Error('Elige una consulta entre ' + names.join(', ') + '.');
  }

  const sql = sections[index + 1].trim();
  const marker = sql.match(/'ID_(PROYECTO|TAREA)'/);
  if (!marker && id !== undefined) throw new Error('Esta consulta no necesita un identificador.');
  if (!marker) return { sql, values: [] };
  if (!id?.trim()) throw new Error('Agrega el ID de ' + marker[1].toLowerCase() + ' al comando.');
  return { sql: sql.replace(marker[0], () => '$1'), values: [id.trim()] };
}

async function main() {
  const [first, second, third, ...extra] = process.argv.slice(2);
  if (!first) {
    throw new Error('Indica el identificador del proyecto y, opcionalmente, el título exacto de la tarea.');
  }
  const byName = first === '--consulta';
  if (byName && extra.length) throw new Error('Usa --consulta NOMBRE y agrega el ID cuando corresponda.');
  const { sql, values } = byName ? namedQuery(second, third) : {
    sql: readFileSync(join(__dirname, 'consulta-demostracion.sql'), 'utf8'),
    values: [first, second ?? 'Publicar calendario de prácticas'],
  };

  const backend = resolve(__dirname, '../../back');
  process.loadEnvFile(join(backend, '.env'));
  const { Pool } = require(join(backend, 'node_modules/pg'));
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 5000,
    options: '-c default_transaction_read_only=on',
  });
  try {
    const { rows } = await pool.query(sql, values);
    if (rows.length) console.table(rows);
    else if (byName) console.log('La consulta no devolvió filas.');
    else throw new Error('La consulta no devolvió filas. Comprueba el proyecto y el título.');
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
