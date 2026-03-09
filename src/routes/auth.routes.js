const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDb } = require('../db');
const { jwtSecret, jwtExpiresIn } = require('../config');

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'email y password son obligatorios.' });
    }

    const db = await getDb();
    const user = await db.get('SELECT id, email, nombre, password_hash FROM usuarios WHERE email = ?', [email]);

    if (!user) {
      return res.status(401).json({ error: 'Credenciales invalidas.' });
    }

    const passwordOk = await bcrypt.compare(password, user.password_hash);
    if (!passwordOk) {
      return res.status(401).json({ error: 'Credenciales invalidas.' });
    }

    const token = jwt.sign(
      { sub: user.id, email: user.email, nombre: user.nombre },
      jwtSecret,
      { expiresIn: jwtExpiresIn }
    );

    return res.status(200).json({
      token,
      tokenType: 'Bearer',
      expiresIn: jwtExpiresIn,
    });
  } catch (error) {
    return res.status(500).json({ error: 'Error interno al autenticar.' });
  }
});

module.exports = router;
