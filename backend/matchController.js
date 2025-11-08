const User = require('../models/User');
const Match = require('../models/Match');

exports.explore = async (req, res) => {
  const users = await User.find({ _id: { $ne: req.user.id } }).select('-password');
  res.json(users);
};

exports.like = async (req, res) => {
  const { likedUserId } = req.body;
  const match = await Match.create({ users: [req.user.id, likedUserId] });
  res.json(match);
};

exports.skip = async (req, res) => {
  res.json({ message: 'User skipped' });
};

exports.getMatches = async (req, res) => {
  const matches = await Match.find({ users: req.user.id }).populate('users');
  res.json(matches);
};
