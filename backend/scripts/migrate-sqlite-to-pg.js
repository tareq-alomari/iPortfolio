#!/usr/bin/env node
/**
 * One-off, idempotent data migration: SQLite -> PostgreSQL.
 *
 * Run AFTER `npm run migrate` (which creates the PostgreSQL schema):
 *   DATABASE_URL=postgresql://user:pass@host:5432/dbname node scripts/migrate-sqlite-to-pg.js
 *
 * Optional: SQLITE_PATH=path/to/database.sqlite (defaults to <repo>/database.sqlite).
 * Existing rows are never overwritten (ON CONFLICT DO NOTHING), so re-running
 * the script is safe after a partial failure.
 */
const path = require('path')
const fs = require('fs')
const { createRequire } = require('module')

const ROOT = path.resolve(__dirname, '..', '..')
const BACKEND = path.join(ROOT, 'backend')
const backendRequire = createRequire(path.join(BACKEND, 'package.json'))

backendRequire('dotenv').config({ path: path.join(BACKEND, '.env') })

const sqlite3 = backendRequire('sqlite3')
const { open } = backendRequire('sqlite')
const { Client } = backendRequire('pg')

const SQLITE_PATH = process.env.SQLITE_PATH || path.join(ROOT, 'database.sqlite')
const DATABASE_URL = process.env.DATABASE_URL

// Parent tables first so foreign keys are always satisfiable.
const TABLES = [
  { name: 'users', conflict: 'id' },
  { name: 'settings', conflict: 'key' },
  { name: 'skills', conflict: 'id' },
  { name: 'projects', conflict: 'id' },
  { name: 'project_images', conflict: 'id' },
  { name: 'blog_posts', conflict: 'id' },
  { name: 'messages', conflict: 'id' },
  { name: 'contact_log', conflict: 'id' },
  { name: 'testimonials', conflict: 'id' },
  { name: 'categories', conflict: 'id' },
  { name: 'chat_sessions', conflict: 'id' },
  { name: 'chat_messages', conflict: 'id' },
]

const BOOL_COLS = new Set(['featured', 'published', 'is_read', 'replied'])
const TIME_COLS = new Set(['created_at', 'updated_at', 'published_at'])

function convert(column, value) {
  if (BOOL_COLS.has(column)) {
    return value === null || value === undefined ? false : Boolean(value)
  }
  // SQLite stores timestamps as 'YYYY-MM-DD HH:mm:ss' with no zone.
  // Treat them as UTC explicitly so the target TIMESTAMPTZ is deterministic.
  if (TIME_COLS.has(column) && typeof value === 'string' && value.trim()) {
    const raw = value.trim()
    const iso = raw.includes('T') ? raw : `${raw.replace(' ', 'T')}Z`
    const date = new Date(iso)
    return Number.isNaN(date.getTime()) ? null : date.toISOString()
  }
  return value
}

async function main() {
  if (!DATABASE_URL) throw new Error('DATABASE_URL is required')
  if (!fs.existsSync(SQLITE_PATH)) throw new Error(`SQLite database not found: ${SQLITE_PATH}`)

  console.log('Ensuring PostgreSQL schema exists...')
  await backendRequire('./src/config/migrate')()

  const sqliteDb = await open({ filename: SQLITE_PATH, driver: sqlite3.Database })
  const pg = new Client({ connectionString: DATABASE_URL })
  await pg.connect()

  let totalInserted = 0
  let totalSkipped = 0

  try {
    await pg.query('BEGIN')
    for (const table of TABLES) {
      const rows = await sqliteDb.all(`SELECT * FROM "${table.name}"`)
      let inserted = 0
      let skipped = 0

      for (const row of rows) {
        const columns = Object.keys(row)
        const values = columns.map((column) => convert(column, row[column]))
        const columnSql = columns.map((column) => `"${column}"`).join(', ')
        const placeholders = columns.map((_, index) => `$${index + 1}`).join(', ')
        const sql = `INSERT INTO ${table.name} (${columnSql}) VALUES (${placeholders}) ` +
          `ON CONFLICT ("${table.conflict}") DO NOTHING`
        const result = await pg.query(sql, values)
        if (result.rowCount === 1) inserted++
        else skipped++
      }

      console.log(`${table.name}: ${inserted} inserted, ${skipped} already present`)
      totalInserted += inserted
      totalSkipped += skipped
    }
    await pg.query('COMMIT')
  } catch (err) {
    await pg.query('ROLLBACK')
    throw err
  } finally {
    await pg.end()
    await sqliteDb.close()
  }

  console.log(`Done. ${totalInserted} rows inserted, ${totalSkipped} skipped (idempotent).`)
}

main().catch((err) => {
  console.error('SQLite -> PostgreSQL migration failed:', err.message)
  process.exit(1)
})
