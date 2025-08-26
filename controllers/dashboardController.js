// controllers/dashboardController.js
const db = require('../db');

exports.showDashboard = (req, res) => {
  const totalPostsQuery = 'SELECT COUNT(*) as count FROM posts';
  const totalViewsQuery = 'SELECT SUM(views) as count FROM posts';
  const mostViewedQuery =
    'SELECT titulo FROM posts ORDER BY views DESC LIMIT 1';

  Promise.all([
    new Promise((resolve, reject) =>
      db.get(totalPostsQuery, (err, row) => (err ? reject(err) : resolve(row)))
    ),
    new Promise((resolve, reject) =>
      db.get(totalViewsQuery, (err, row) => (err ? reject(err) : resolve(row)))
    ),
    new Promise((resolve, reject) =>
      db.get(mostViewedQuery, (err, row) => (err ? reject(err) : resolve(row)))
    ),
  ])
    .then(([totalPosts, totalViews, mostViewed]) => {
      res.render('dashboard', {
        usuario: req.session.user,
        stats: {
          totalPosts: totalPosts.count || 0,
          totalViews: totalViews.count || 0,
          mostViewed: mostViewed || { titulo: 'Nenhum' },
        },
      });
    })
    .catch((err) => {
      console.error('Erro ao buscar dados do dashboard:', err);
      res.status(500).send('Erro ao carregar o dashboard.');
    });
};

exports.showAnalytics = (req, res) => {
  const queries = {
    totalPosts: 'SELECT COUNT(*) as count FROM posts',
    totalViews: 'SELECT SUM(views) as count FROM posts',
    mostViewed: 'SELECT titulo, views FROM posts ORDER BY views DESC LIMIT 1',
    postsPerMonth: `SELECT strftime('%Y-%m', criado_em) as month, COUNT(*) as postCount FROM posts GROUP BY month ORDER BY month ASC LIMIT 12`,
    topPosts: `SELECT titulo, views FROM posts WHERE views > 0 ORDER BY views DESC LIMIT 5`,
  };

  Promise.all([
    new Promise((resolve, reject) =>
      db.get(queries.totalPosts, (err, row) =>
        err ? reject(err) : resolve(row)
      )
    ),
    new Promise((resolve, reject) =>
      db.get(queries.totalViews, (err, row) =>
        err ? reject(err) : resolve(row)
      )
    ),
    new Promise((resolve, reject) =>
      db.get(queries.mostViewed, (err, row) =>
        err ? reject(err) : resolve(row)
      )
    ),
    new Promise((resolve, reject) =>
      db.all(queries.postsPerMonth, (err, rows) =>
        err ? reject(err) : resolve(rows)
      )
    ),
    new Promise((resolve, reject) =>
      db.all(queries.topPosts, (err, rows) =>
        err ? reject(err) : resolve(rows)
      )
    ),
  ])
    .then(([totalPosts, totalViews, mostViewed, postsPerMonth, topPosts]) => {
      res.render('analytics', {
        user: req.session.user,
        stats: {
          totalPosts: totalPosts.count,
          totalViews: totalViews.count || 0,
          mostViewed: mostViewed || { titulo: 'Nenhum', views: 0 },
        },
        postsPerMonthData: {
          labels: postsPerMonth.map((p) => p.month),
          data: postsPerMonth.map((p) => p.postCount),
        },
        topPostsData: {
          labels: topPosts.map((p) => p.titulo),
          data: topPosts.map((p) => p.views),
        },
      });
    })
    .catch((err) => {
      console.error('Erro ao carregar análises:', err);
      res.status(500).send('Erro ao carregar página de análises.');
    });
};

exports.showConfig = (req, res) => {
  const userQuery =
    'SELECT id, displayName, email, bio, profilePictureUrl FROM users WHERE username = ?';
  const settingsQuery = 'SELECT key, value FROM settings';

  Promise.all([
    new Promise((resolve, reject) =>
      db.get(userQuery, [req.session.user], (err, row) =>
        err ? reject(err) : resolve(row)
      )
    ),
    new Promise((resolve, reject) =>
      db.all(settingsQuery, [], (err, rows) =>
        err ? reject(err) : resolve(rows)
      )
    ),
  ])
    .then(([userData, settingsRows]) => {
      const siteSettings = settingsRows.reduce((acc, row) => {
        acc[row.key] = row.value;
        return acc;
      }, {});
      res.render('config', {
        user: req.session.user,
        userData,
        siteSettings,
      });
    })
    .catch((err) => {
      console.error(err);
      res.status(500).send('Erro ao buscar as configurações.');
    });
};

exports.updateConfig = (req, res) => {
  const {
    displayName,
    bio,
    profilePictureUrl,
    siteTitle,
    siteTagline,
    postsPerPage,
  } = req.body;
  const { newPassword, confirmPassword } = req.body;

  const queries = [
    {
      sql: 'UPDATE users SET displayName = ?, bio = ?, profilePictureUrl = ? WHERE username = ?',
      params: [displayName, bio, profilePictureUrl, req.session.user],
    },
    {
      sql: 'UPDATE settings SET value = ? WHERE key = ?',
      params: [siteTitle, 'siteTitle'],
    },
    {
      sql: 'UPDATE settings SET value = ? WHERE key = ?',
      params: [siteTagline, 'siteTagline'],
    },
    {
      sql: 'UPDATE settings SET value = ? WHERE key = ?',
      params: [postsPerPage, 'postsPerPage'],
    },
  ];

  db.serialize(() => {
    db.run('BEGIN TRANSACTION');
    queries.forEach((q) => db.run(q.sql, q.params));
    db.run('COMMIT', (err) => {
      if (err) {
        db.run('ROLLBACK');
        console.error(err);
        return res.status(500).send('Erro ao salvar as configurações.');
      }

      if (newPassword && newPassword === confirmPassword) {
        const passQuery = 'UPDATE users SET password = ? WHERE username = ?'; // Lembre-se de usar hash!
        db.run(passQuery, [newPassword, req.session.user]);
      }

      res.redirect('/config');
    });
  });
};
