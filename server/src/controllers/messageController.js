const prisma = require('../utils/prisma');

function conversationIdFor(a, b) {
  return [a, b].sort().join('_');
}

async function sendMessage(req, res, next) {
  try {
    const { receiverId, content } = req.body;
    if (!receiverId || !content) return res.status(400).json({ message: 'receiverId and content are required' });

    const message = await prisma.message.create({
      data: {
        senderId: req.user.id,
        receiverId,
        content,
        conversationId: conversationIdFor(req.user.id, receiverId),
      },
    });
    res.status(201).json({ message });
  } catch (err) {
    next(err);
  }
}

// Returns the message thread between the caller and another user
async function getConversation(req, res, next) {
  try {
    const { userId } = req.params;
    const conversationId = conversationIdFor(req.user.id, userId);

    const messages = await prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
    });

    await prisma.message.updateMany({
      where: { conversationId, receiverId: req.user.id, read: false },
      data: { read: true },
    });

    res.json({ messages });
  } catch (err) {
    next(err);
  }
}

// Lists distinct conversations for the caller with last-message preview
async function listConversations(req, res, next) {
  try {
    const messages = await prisma.message.findMany({
      where: { OR: [{ senderId: req.user.id }, { receiverId: req.user.id }] },
      orderBy: { createdAt: 'desc' },
    });

    const seen = new Map();
    for (const m of messages) {
      if (!seen.has(m.conversationId)) {
        const otherUserId = m.senderId === req.user.id ? m.receiverId : m.senderId;
        seen.set(m.conversationId, { conversationId: m.conversationId, otherUserId, lastMessage: m });
      }
    }

    const conversations = Array.from(seen.values());
    const userIds = conversations.map((c) => c.otherUserId);
    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, fullName: true, role: true },
    });
    const userMap = Object.fromEntries(users.map((u) => [u.id, u]));

    res.json({
      conversations: conversations.map((c) => ({ ...c, otherUser: userMap[c.otherUserId] })),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { sendMessage, getConversation, listConversations };
