const path = require('path');
const bcrypt = require('bcryptjs');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

const DB_PATH = path.join(process.cwd(), 'foro.db');

async function getDb() {
  return open({
    filename: DB_PATH,
    driver: sqlite3.Database,
  });
}

async function initDb() {
  const db = await getDb();

  await db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      nombre TEXT NOT NULL,
      password_hash TEXT NOT NULL
    );
  `);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS topicos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario_id INTEGER NOT NULL,
      titulo TEXT NOT NULL,
      mensaje TEXT NOT NULL,
      nombre_curso TEXT NOT NULL,
      fecha_creacion TEXT NOT NULL,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    );
  `);

  const adminEmail = 'admin@foro.com';
  const existingAdmin = await db.get('SELECT id FROM usuarios WHERE email = ?', [adminEmail]);

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash('123456', 10);
    await db.run(
      'INSERT INTO usuarios (email, nombre, password_hash) VALUES (?, ?, ?)',
      [adminEmail, 'Admin Foro', passwordHash]
    );
  }

  const existingTopics = await db.get('SELECT COUNT(*) AS total FROM topicos');
  if (existingTopics.total === 0) {
    const user = await db.get('SELECT id FROM usuarios WHERE email = ?', [adminEmail]);
    const now = new Date().toISOString();

    await db.run(
      'INSERT INTO topicos (usuario_id, titulo, mensaje, nombre_curso, fecha_creacion) VALUES (?, ?, ?, ?, ?)',
      [user.id, 'Duda sobre API REST', '¿Como estructuro mis endpoints?', 'Backend', now]
    );
    await db.run(
      'INSERT INTO topicos (usuario_id, titulo, mensaje, nombre_curso, fecha_creacion) VALUES (?, ?, ?, ?, ?)',
      [user.id, 'Sugerencia de seguridad', 'Podriamos agregar refresh token.', 'Seguridad', now]
    );
    await db.run(
      'INSERT INTO topicos (usuario_id, titulo, mensaje, nombre_curso, fecha_creacion) VALUES (?, ?, ?, ?, ?)',
      [user.id, 'Error 403 en POST', 'Me aparece 403 al crear topico.', 'JWT', now]
    );
  }

  return db;
}

module.exports = {
  getDb,
  initDb,
};
