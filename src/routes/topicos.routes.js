const express = require('express');
const { getDb } = require('../db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

router.get('/topicos', async (req, res) => {
  try {
    const db = await getDb();
    const rows = await db.all(
      `SELECT t.id, t.usuario_id AS usuarioId, t.titulo, t.mensaje, t.nombre_curso AS nombreCurso, t.fecha_creacion AS fechaCreacion
       FROM topicos t
       ORDER BY t.id DESC`
    );
    return res.status(200).json(rows);
  } catch (error) {
    return res.status(500).json({ error: 'No se pudieron listar los topicos.' });
  }
});

router.get('/topicos/:id', async (req, res) => {
  try {
    const db = await getDb();
    const topic = await db.get(
      `SELECT t.id, t.usuario_id AS usuarioId, t.titulo, t.mensaje, t.nombre_curso AS nombreCurso, t.fecha_creacion AS fechaCreacion
       FROM topicos t
       WHERE t.id = ?`,
      [req.params.id]
    );

    if (!topic) {
      return res.status(404).json({ error: 'Topico no encontrado.' });
    }

    return res.status(200).json(topic);
  } catch (error) {
    return res.status(500).json({ error: 'No se pudo obtener el topico.' });
  }
});

router.post('/topicos', authRequired, async (req, res) => {
  try {
    const { usuarioId, titulo, mensaje, nombreCurso } = req.body;

    if (!usuarioId || !titulo || !mensaje || !nombreCurso) {
      return res.status(400).json({
        error: 'usuarioId, titulo, mensaje y nombreCurso son obligatorios.',
      });
    }

    const db = await getDb();
    const user = await db.get('SELECT id FROM usuarios WHERE id = ?', [usuarioId]);

    if (!user) {
      return res.status(400).json({ error: 'El usuario indicado no existe.' });
    }

    const fechaCreacion = new Date().toISOString();
    const result = await db.run(
      `INSERT INTO topicos (usuario_id, titulo, mensaje, nombre_curso, fecha_creacion)
       VALUES (?, ?, ?, ?, ?)`,
      [usuarioId, titulo, mensaje, nombreCurso, fechaCreacion]
    );

    const created = await db.get(
      `SELECT t.id, t.usuario_id AS usuarioId, t.titulo, t.mensaje, t.nombre_curso AS nombreCurso, t.fecha_creacion AS fechaCreacion
       FROM topicos t
       WHERE t.id = ?`,
      [result.lastID]
    );

    return res.status(201).json(created);
  } catch (error) {
    return res.status(500).json({ error: 'No se pudo crear el topico.' });
  }
});

router.put('/topicos/:id', authRequired, async (req, res) => {
  try {
    const { titulo, mensaje, nombreCurso } = req.body;
    if (!titulo || !mensaje || !nombreCurso) {
      return res.status(400).json({
        error: 'titulo, mensaje y nombreCurso son obligatorios.',
      });
    }

    const db = await getDb();
    const existing = await db.get('SELECT id FROM topicos WHERE id = ?', [req.params.id]);
    if (!existing) {
      return res.status(404).json({ error: 'Topico no encontrado.' });
    }

    await db.run(
      'UPDATE topicos SET titulo = ?, mensaje = ?, nombre_curso = ? WHERE id = ?',
      [titulo, mensaje, nombreCurso, req.params.id]
    );

    const updated = await db.get(
      `SELECT t.id, t.usuario_id AS usuarioId, t.titulo, t.mensaje, t.nombre_curso AS nombreCurso, t.fecha_creacion AS fechaCreacion
       FROM topicos t
       WHERE t.id = ?`,
      [req.params.id]
    );

    return res.status(200).json(updated);
  } catch (error) {
    return res.status(500).json({ error: 'No se pudo actualizar el topico.' });
  }
});

router.delete('/topicos/:id', authRequired, async (req, res) => {
  try {
    const db = await getDb();
    const existing = await db.get('SELECT id FROM topicos WHERE id = ?', [req.params.id]);
    if (!existing) {
      return res.status(404).json({ error: 'Topico no encontrado.' });
    }

    await db.run('DELETE FROM topicos WHERE id = ?', [req.params.id]);

    return res.status(200).json({ message: `Topico ${req.params.id} eliminado correctamente.` });
  } catch (error) {
    return res.status(500).json({ error: 'No se pudo eliminar el topico.' });
  }
});

module.exports = router;
