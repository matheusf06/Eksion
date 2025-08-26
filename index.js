// index.js
const express = require('express');
const session = require('express-session');
const db = require('./db'); // A conexão com o DB continua aqui

// Importar rotas
const postController = require('./controllers/postController');
const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();
const PORT = 3000;

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configurar sessão
app.use(
  session({
    secret: 'umSegredoBemSecreto123!',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 600000 },
  })
);

// Configurar View Engine
app.set('view engine', 'ejs');
app.set('views', './views');

// --- Usar as Rotas ---

// Rota Raiz (Página principal pública)
app.get('/', postController.getPublicPosts);

// Rotas de Autenticação (prefixo opcional, mas aqui não precisa)
app.use(authRoutes);

// Rotas de Posts (todas começarão com /posts)
app.use('/posts', postRoutes);

// Rotas do Painel Administrativo
app.use(dashboardRoutes);

// Iniciar o servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
