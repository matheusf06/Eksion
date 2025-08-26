// middleware/authMiddleware.js

const isAuthenticated = (req, res, next) => {
  if (!req.session.user) {
    // Se não houver usuário na sessão, redireciona para a página de login.
    return res.redirect('/login');
  }
  // Se houver, permite que a requisição continue para a próxima função (o controller).
  next();
};

module.exports = {
  isAuthenticated,
};
