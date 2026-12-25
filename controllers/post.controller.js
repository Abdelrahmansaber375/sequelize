const { Post, User, Comment } = require('../models/associations');

// POST /posts - body: { title, content, userId }
const createPost = async (req, res) => {
  try {
    const { title, content, userId } = req.body;
    const post = new Post({ title, content, userId });
    await post.save();
    return res.status(201).json({ message: 'Post created successfully.' });
  } catch (error) {
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(400).json({ message: error.message });
    }
    console.error(error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// DELETE /posts/:postId - body: { userId }
// The assignment does not specify how the current user is authenticated.
// For this assignment, userId is supplied in the request body to check ownership.
const deletePost = async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ message: 'userId is required in the request body.' });

    const post = await Post.findByPk(req.params.postId);
    if (!post) return res.status(404).json({ message: 'Post not found.' });

    if (Number(post.userId) !== Number(userId)) {
      return res.status(403).json({ message: 'You are not authorized to delete this post.' });
    }

    await post.destroy(); // paranoid:true => soft delete
    return res.status(200).json({ message: 'Post deleted.' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// GET /posts/details
const getPostsDetails = async (req, res) => {
  try {
    const posts = await Post.findAll({
      attributes: ['id', 'title'],
      include: [
        { model: User, as: 'user', attributes: ['id', 'name'] },
        { model: Comment, as: 'comments', attributes: ['id', 'content'] },
      ],
      order: [['createdAt', 'DESC']],
    });
    return res.status(200).json(posts);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

// GET /posts/comment-count
const getPostsCommentCount = async (req, res) => {
  try {
    const posts = await Post.findAll({
      attributes: [
        'id',
        'title',
        [Post.sequelize.fn('COUNT', Post.sequelize.col('comments.id')), 'commentCount'],
      ],
      include: [{ model: Comment, as: 'comments', attributes: [] }],
      group: ['Post.id'],
      order: [['id', 'ASC']],
      raw: true,
    });
    return res.status(200).json(posts);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

module.exports = { createPost, deletePost, getPostsDetails, getPostsCommentCount };
