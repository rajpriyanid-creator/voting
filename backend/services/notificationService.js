const Notification = require('../models/Notification');
const { emitToUser } = require('./socketService');

const notify = async (userId, { title, message, type = 'info', link = '' }) => {
  const notif = await Notification.create({ recipient: userId, title, message, type, link });
  emitToUser(userId.toString(), 'notification', notif);
  return notif;
};

const notifyMany = async (userIds, payload) => {
  const promises = userIds.map((uid) => notify(uid, payload));
  return Promise.allSettled(promises);
};

module.exports = { notify, notifyMany };
