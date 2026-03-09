const express = require('express');
const morgan = require('morgan');
const { port } = require('./config');
const { initDb } = require('./db');
const authRoutes = require('./routes/auth.routes');
const topicosRoutes = require('./routes/topicos.routes');

const app = express();

app.use(morgan('dev'));
app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({
    name: 'MiAPI Foro',
    version: '1.0.0',
    endpoints: ['/login', '/topicos', '/topicos/:id'],
  });
});

app.use(authRoutes);
app.use(topicosRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada.' });
});

async function start() {
  try {
    await initDb();
    app.listen(port, () => {
      console.log(`API de foro escuchando en http://localhost:${port}`);
    });
  } catch (error) {
    console.error('No se pudo iniciar la API:', error);
    process.exit(1);
  }
}

start();
