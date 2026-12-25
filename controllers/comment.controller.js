const { Op } = require('sequelize');
const { Comment, User, Post } = require('../models/associations');

// POST /comments - body: { comments: [{ content, postId, userId }, ...] }
const createBulkComments = async (req, res) => {
  try {
    const { comments } = req.body;
    if (!Array.isArray(comments) || comments.length === 0) {
      return res.status(400).json({ message: 'comments must be a non-empty array.' });
    }

    await Comment.bulkCreate(comments, { validate: true });
    return res.status(201).json({ message: 'comments created.' });
  } catch (error) {
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(400).json({ message: error.message });
    }
    console.error(error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// PATCH /comments/:commentId - body: { userId, content }
const updateComment = async (req, res) => {
  try {
    const { userId, content } = req.body;
    if (!userId || typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({ message: 'userId and content are required.' });
    }

    const comment = await Comment.findByPk(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'comment not found.' });

    if (Number(comment.userId) !== Number(userId)) {
      return res.status(403).json({ message: 'You are not authorized to update this comment.' });
    }

    comment.content = content;
    await comment.save();
    return res.status(200).json({ message: 'Comment updated.' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// POST /comments/find-or-create - body: { postId, userId, content }
const findOrCreateComment = async (req, res) => {
  try {
    const { postId, userId, content } = req.body;
    if (!postId || !userId || typeof content !== 'string' || !content.trim()) {
      return res.status(400).json({ message: 'postId, userId and content are required.' });
    }

    const [comment, created] = await Comment.findOrCreate({
      where: { postId, userId, content },
      defaults: { postId, userId, content },
    });

    return res.status(200).json({ comment, created });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(400).json({ message: error.message });
    }
    console.error(error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// GET /comments/search?word=...
const searchComments = async (req, res) => {
  try {
    const { word } = req.query;
    if (!word) return res.status(400).json({ message: 'word query parameter is required.' });

    const { count, rows } = await Comment.findAndCountAll({
      where: { content: { [Op.like]: `%${word}%` } },
      order: [['createdAt', 'DESC']],
    });

    if (count === 0) return res.status(404).json({ message: 'no comments found.' });
    return res.status(200).json({ count, comments: rows });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// GET /comments/newest/:postId
const getNewestComments = async (req, res) => {
  try {
    const comments = await Comment.findAll({
      where: { postId: req.params.postId },
      attributes: ['id', 'content', 'createdAt'],
      order: [['createdAt', 'DESC']],
      limit: 3,
    });
    return res.status(200).json(comments);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// GET /comments/details/:id
const getCommentDetails = async (req, res) => {
  try {
    const comment = await Comment.findByPk(req.params.id, {
      attributes: ['id', 'content'],
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: Post, as: 'post', attributes: ['id', 'title', 'content'] },
      ],
    });
    if (!comment) return res.status(404).json({ message: 'no comment found' });
    return res.status(200).json(comment);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

module.exports = {
  createBulkComments,
  updateComment,
  findOrCreateComment,
  searchComments,
  getNewestComments,
  getCommentDetails,
};
