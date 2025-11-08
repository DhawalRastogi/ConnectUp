const Message = require('../models/Message');

exports.getMessages = async (req, res) => {
  const messages = await Message.find({ match: req.params.matchId }).populate('sender');
  res.json(messages);
};

exports.getConversations = async (req, res) => {
  const messages = await Message.find({ sender: req.user.id }).populate('match');
  res.json(messages);
};

exports.markAsRead = async (req, res) => {
  await Message.updateMany({ match: req.params.matchId }, { read: true });
  res.json({ message: 'Marked as read' });
};
