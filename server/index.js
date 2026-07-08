import express from 'express'
import cors from 'cors'
import db from './db.js'

const app = express()
app.use(cors())
app.use(express.json())

const asArray = (stmt) => {
  const rows = stmt.all()
  return rows.length ? rows : []
}

app.get('/api/movimientos', (req, res) => {
  const { desde, hasta, tipo, categoria } = req.query
  let sql = 'SELECT * FROM movimientos WHERE 1=1'
  const params = []
  if (desde) { sql += ' AND fecha >= ?'; params.push(desde) }
  if (hasta) { sql += ' AND fecha <= ?'; params.push(hasta) }
  if (tipo) { sql += ' AND tipo = ?'; params.push(tipo) }
  if (categoria) { sql += ' AND categoria = ?'; params.push(categoria) }
  sql += ' ORDER BY fecha DESC'
  res.json(asArray(db.prepare(sql).all(...params)))
})

app.post('/api/movimientos', (req, res) => {
  const { tipo, monto, categoria, descripcion, fecha } = req.body
  const result = db.prepare(
    'INSERT INTO movimientos (tipo, monto, categoria, descripcion, fecha) VALUES (?, ?, ?, ?, ?)'
  ).run(tipo, monto, categoria, descripcion || '', fecha)
  res.json({ id: result.lastInsertRowid })
})

app.delete('/api/movimientos/:id', (req, res) => {
  db.prepare('DELETE FROM movimientos WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})

app.get('/api/movimientos/resumen', (req, res) => {
  const { mes, año } = req.query
  const m = mes || String(new Date().getMonth() + 1).padStart(2, '0')
  const a = año || new Date().getFullYear()

  const ingresos = db.prepare(
    "SELECT COALESCE(SUM(monto),0) as total FROM movimientos WHERE tipo='ingreso' AND strftime('%m',fecha)=? AND strftime('%Y',fecha)=?"
  ).get(m, a)

  const gastos = db.prepare(
    "SELECT COALESCE(SUM(monto),0) as total FROM movimientos WHERE tipo='gasto' AND strftime('%m',fecha)=? AND strftime('%Y',fecha)=?"
  ).get(m, a)

  const porCategoria = asArray(db.prepare(
    "SELECT categoria, SUM(monto) as total FROM movimientos WHERE tipo='gasto' AND strftime('%m',fecha)=? AND strftime('%Y',fecha)=? GROUP BY categoria ORDER BY total DESC"
  ).all(m, a))

  res.json({
    ingresos: ingresos.total,
    gastos: gastos.total,
    balance: ingresos.total - gastos.total,
    porCategoria
  })
})

app.get('/api/inversiones', (req, res) => {
  res.json(asArray(db.prepare('SELECT * FROM inversiones ORDER BY simbolo').all()))
})

app.post('/api/inversiones', (req, res) => {
  const { simbolo, nombre, cantidad, precio_compra, precio_actual, moneda } = req.body
  const result = db.prepare(
    'INSERT INTO inversiones (simbolo, nombre, cantidad, precio_compra, precio_actual, moneda) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(simbolo, nombre, cantidad, precio_compra, precio_actual || precio_compra, moneda || 'USD')
  res.json({ id: result.lastInsertRowid })
})

app.put('/api/inversiones/:id/precio', (req, res) => {
  const { precio_actual } = req.body
  db.prepare('UPDATE inversiones SET precio_actual = ? WHERE id = ?').run(precio_actual, req.params.id)
  res.json({ ok: true })
})

app.delete('/api/inversiones/:id', (req, res) => {
  db.prepare('DELETE FROM inversiones WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})

app.get('/api/categorias', (req, res) => {
  const { tipo } = req.query
  if (tipo) {
    res.json(asArray(db.prepare('SELECT * FROM categorias WHERE tipo = ? ORDER BY nombre').all(tipo)))
  } else {
    res.json(asArray(db.prepare('SELECT * FROM categorias ORDER BY tipo, nombre').all()))
  }
})

const PORT = 3001
app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`))
