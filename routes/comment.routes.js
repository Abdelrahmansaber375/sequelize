const express = require('express');
const controller = require('../controllers/comment.controller');
const router = express.Router();

router.post('/comments', controller.createBulkComments);
router.patch('/comments/:commentId', controller.updateComment);
router.post('/comments/find-or-create', controller.findOrCreateComment);
router.get('/comments/search', controller.searchComments);
router.get('/comments/newest/:postId', controller.getNewestComments);
router.get('/comments/details/:id', controller.getCommentDetails);

module.exports = router;
