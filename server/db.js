import Database from 'better-sqlite3'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { existsSync, mkdirSync } from 'fs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const dataDir = join(__dirname, '..', 'data')
if (!existsSync(dataDir)) mkdirSync(dataDir)

const db = new Database(join(dataDir, 'finanzas.db'))
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS movimientos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo TEXT NOT NULL CHECK(tipo IN ('ingreso','gasto')),
    monto REAL NOT NULL,
    categoria TEXT NOT NULL,
    descripcion TEXT DEFAULT '',
    fecha TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS inversiones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    simbolo TEXT NOT NULL,
    nombre TEXT NOT NULL,
    cantidad REAL NOT NULL,
    precio_compra REAL NOT NULL,
    precio_actual REAL DEFAULT 0,
    moneda TEXT DEFAULT 'USD',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS categorias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL UNIQUE,
    tipo TEXT NOT NULL CHECK(tipo IN ('ingreso','gasto'))
  );

  INSERT OR IGNORE INTO categorias (nombre, tipo) VALUES
    ('Sueldo', 'ingreso'),
    ('Freelance', 'ingreso'),
    ('Inversiones', 'ingreso'),
    ('Otros ingresos', 'ingreso'),
    ('Alimentación', 'gasto'),
    ('Transporte', 'gasto'),
    ('Vivienda', 'gasto'),
    ('Servicios', 'gasto'),
    ('Entretenimiento', 'gasto'),
    ('Salud', 'gasto'),
    ('Educación', 'gasto'),
    ('Otros gastos', 'gasto');
`)

export default db
