const User = require('../models/User');

exports.getProfile = async (req, res) => {
  const user = await User.findById(req.params.userId);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
};

exports.updateProfile = async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.userId, req.body, { new: true });
  res.json(user);
};

exports.uploadProfilePicture = async (req, res) => {
  const user = await User.findByIdAndUpdate(req.user.id, { image: req.file.path }, { new: true });
  res.json(user);
};

exports.deleteAccount = async (req, res) => {
  await User.findByIdAndDelete(req.params.userId);
  res.json({ message: 'Account deleted' });
};
