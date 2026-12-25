const express = require('express');
const controller = require('../controllers/post.controller');
const router = express.Router();

router.post('/posts', controller.createPost);
router.delete('/posts/:postId', controller.deletePost);
router.get('/posts/details', controller.getPostsDetails);
router.get('/posts/comment-count', controller.getPostsCommentCount);

module.exports = router;
