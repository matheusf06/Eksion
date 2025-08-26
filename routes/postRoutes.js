// routes/postRoutes.js
const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { isAuthenticated } = require('../middleware/authMiddleware');

// Rotas de Admin para gerenciar posts (protegidas)
router.get('/', isAuthenticated, postController.getAllPostsAdmin);
router.get('/novo', isAuthenticated, postController.showNewPostForm);
router.post('/novo', isAuthenticated, postController.createPost);
router.get('/edit/:id', isAuthenticated, postController.showEditPostForm);
router.post('/edit/:id', isAuthenticated, postController.updatePost);
router.get('/delete/:id', isAuthenticated, postController.deletePost);

// Rota pública para ver um post específico
// OBS: Esta rota deve vir DEPOIS das rotas mais específicas como '/novo' para não haver conflito.
router.get('/:id', postController.getPostById);

module.exports = router;
