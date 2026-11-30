#!/usr/bin/env node
/**
 * PostgreSQL logical backup — pg_dump in custom format (compressable,
 * restorable with pg_restore). Schedule with Task Scheduler on Windows.
 *
 * Reads DATABASE_URL from backend/.env or process.env.
 * Optional: BACKUP_DIR, RETENTION_DAYS, PG_DUMP, PG_RESTORE (full binary paths).
 */
const path = require('path')
const fs = require('fs')
const { spawnSync } = require('child_process')
const { createRequire } = require('module')

const ROOT = path.resolve(__dirname, '..', '..')
const BACKEND = path.join(ROOT, 'backend')
const backendRequire = createRequire(path.join(BACKEND, 'package.json'))

backendRequire('dotenv').config({ path: path.join(BACKEND, '.env') })

const DATABASE_URL = process.env.DATABASE_URL
const BACKUP_DIR = process.env.BACKUP_DIR || path.join(ROOT, 'backups')
const RETENTION_DAYS = Number(process.env.RETENTION_DAYS || 7)
const PG_DUMP = process.env.PG_DUMP || 'pg_dump'
const PG_RESTORE = process.env.PG_RESTORE || 'pg_restore'

function run(binary, args, env) {
  const result = spawnSync(binary, args, { env, encoding: 'utf8' })
  if (result.error) throw new Error(`${binary} could not run: ${result.error.message}`)
  if (result.status !== 0) throw new Error(`${binary} failed: ${(result.stderr || '').trim()}`)
  return result.stdout || ''
}

async function main() {
  if (!DATABASE_URL) throw new Error('DATABASE_URL is required')

  const url = new URL(DATABASE_URL)
  const database = decodeURIComponent(url.pathname.slice(1))
  if (!database) throw new Error('DATABASE_URL must include a database name')

  fs.mkdirSync(BACKUP_DIR, { recursive: true })
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const destination = path.join(BACKUP_DIR, `database_${stamp}.dump`)

  const env = {
    ...process.env,
    PGPASSWORD: decodeURIComponent(url.password || ''),
  }
  const args = [
    '--format=custom',
    `--file=${destination}`,
    `--host=${url.hostname || 'localhost'}`,
    `--port=${url.port || '5432'}`,
    `--username=${decodeURIComponent(url.username || 'postgres')}`,
    `--dbname=${database}`,
    '--no-owner',
    '--no-privileges',
  ]

  run(PG_DUMP, args, env)

  const size = fs.statSync(destination).size
  if (size === 0) throw new Error(`Backup file is empty: ${destination}`)

  // Verify the archive is readable, not just non-empty.
  try {
    const listing = run(PG_RESTORE, ['-l', destination], env)
    if (!listing.includes(';')) throw new Error('pg_restore -l returned no objects')
  } catch (err) {
    if (!/could not run/.test(err.message)) throw err
    console.warn(`Warning: ${PG_RESTORE} not available; archive listing skipped.`)
  }

  console.log(`[${new Date().toISOString()}] Backup saved: ${destination} (${Math.round(size / 1024)} KB)`)

  if (Number.isFinite(RETENTION_DAYS) && RETENTION_DAYS > 0) {
    const cutoff = Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000
    let removed = 0
    for (const name of fs.readdirSync(BACKUP_DIR)) {
      if (!/^database_.*\.dump$/.test(name)) continue
      const full = path.join(BACKUP_DIR, name)
      if (fs.statSync(full).mtimeMs < cutoff) {
        fs.unlinkSync(full)
        removed++
      }
    }
    console.log(`Removed ${removed} backup(s) older than ${RETENTION_DAYS} day(s).`)
  }
}

main().catch((err) => {
  console.error('Backup failed:', err.message)
  process.exit(1)
})
