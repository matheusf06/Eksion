// controllers/postController.js
const db = require('../db'); // O caminho para o db agora é '../db'

// Rota raiz (página inicial do blog)
exports.getPublicPosts = (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 6;
  const offset = (page - 1) * limit;

  const postsQuery =
    'SELECT * FROM posts WHERE status = "published" ORDER BY criado_em DESC LIMIT ? OFFSET ?';
  const countQuery =
    'SELECT COUNT(*) as total FROM posts WHERE status = "published"';

  Promise.all([
    new Promise((resolve, reject) => {
      db.all(postsQuery, [limit, offset], (err, rows) =>
        err ? reject(err) : resolve(rows)
      );
    }),
    new Promise((resolve, reject) => {
      db.get(countQuery, [], (err, row) => (err ? reject(err) : resolve(row)));
    }),
  ])
    .then(([posts, totalResult]) => {
      const postsFormatados = posts.map((post) => ({
        ...post,
        corpo: post.corpo.replace(/<[^>]*>/g, ''),
      }));
      const totalPages = Math.ceil(totalResult.total / limit);
      res.render('index', {
        posts: postsFormatados,
        user: req.session.user,
        page,
        totalPages,
      });
    })
    .catch((err) => {
      console.error('Erro ao buscar dados da página inicial:', err);
      res.status(500).send('Erro ao carregar a página.');
    });
};

// Ver um post específico
exports.getPostById = (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM posts WHERE id = ?', [id], (err, post) => {
    if (err) return res.status(500).send('Erro ao buscar post');
    if (!post) return res.status(404).send('Post não encontrado');

    if (post.status === 'published' && !req.session.user) {
      const updateViewsQuery =
        'UPDATE posts SET views = views + 1 WHERE id = ?';
      db.run(updateViewsQuery, [id], (updateErr) => {
        if (updateErr)
          console.error('Erro ao atualizar visualizações:', updateErr.message);
      });
    }

    const postFormatado = {
      ...post,
      criado_em_formatado: new Date(
        post.criado_em.replace(' ', 'T')
      ).toLocaleString('pt-BR'),
    };

    const backUrl = req.query.from === 'posts' ? '/posts' : '/';

    res.render('posts/post', {
      post: postFormatado,
      user: req.session.user || null,
      backUrl: backUrl,
    });
  });
};

// Listar todos os posts (área administrativa)
exports.getAllPostsAdmin = (req, res) => {
  db.all('SELECT * FROM posts ORDER BY criado_em DESC', [], (err, posts) => {
    if (err) return res.status(500).send('Erro ao buscar posts');

    const postsFormatados = posts.map((post) => ({
      ...post,
      criado_em_formatado: new Date(
        post.criado_em.replace(' ', 'T')
      ).toLocaleString('pt-BR'),
    }));

    res.render('posts/index', {
      // Corrigido para renderizar a view correta
      posts: postsFormatados,
      user: req.session.user,
    });
  });
};

// Mostrar formulário de novo post
exports.showNewPostForm = (req, res) => {
  res.render('posts/novo', { user: req.session.user, post: {} });
};

// Criar um novo post
exports.createPost = (req, res) => {
  const { titulo, corpo, imageUrl, category, action } = req.body;
  const status = action === 'draft' ? 'draft' : 'published';

  if (!titulo || !corpo)
    return res.status(400).send('Título e corpo são obrigatórios');

  const query =
    'INSERT INTO posts (titulo, corpo, status, imageUrl, category) VALUES (?, ?, ?, ?, ?)';
  db.run(query, [titulo, corpo, status, imageUrl, category], function (err) {
    if (err) {
      console.error(err.message);
      return res.status(500).send('Erro ao salvar o post.');
    }
    res.redirect('/posts');
  });
};

// Mostrar formulário de edição
exports.showEditPostForm = (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM posts WHERE id = ?', [id], (err, post) => {
    if (err) return res.status(500).send('Erro ao buscar post');
    if (!post) return res.status(404).send('Post não encontrado');
    res.render('posts/editar', { post, user: req.session.user });
  });
};

// Atualizar um post
exports.updatePost = (req, res) => {
  const { id } = req.params;
  const { titulo, corpo, imageUrl, category, action } = req.body;
  const status = action === 'draft' ? 'draft' : 'published';

  const query =
    'UPDATE posts SET titulo = ?, corpo = ?, status = ?, imageUrl = ?, category = ? WHERE id = ?';
  db.run(
    query,
    [titulo, corpo, status, imageUrl, category, id],
    function (err) {
      if (err) {
        console.error(err.message);
        return res.status(500).send('Erro ao atualizar o post.');
      }
      res.redirect('/posts');
    }
  );
};

// Deletar um post
exports.deletePost = (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM posts WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).send('Erro ao deletar post');
    if (this.changes === 0) return res.status(404).send('Post não encontrado');
    res.redirect('/posts');
  });
};
