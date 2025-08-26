// controllers/authController.js

exports.showLoginPage = (req, res) => {
  res.render('login', { error: null });
};

exports.login = (req, res) => {
  const { username, password } = req.body;

  // Em uma aplicação real, você validaria com o banco de dados e usaria senhas com hash.
  if (username === 'admin' && password === '1234') {
    req.session.user = username;
    return res.redirect('/dashboard');
  } else {
    return res.render('login', { error: 'Usuário ou senha inválidos.' });
  }
};

exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).send('Erro ao sair');
    }
    res.redirect('/');
  });
};