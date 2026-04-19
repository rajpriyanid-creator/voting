const Report = require('../models/Report');
const ModerationAction = require('../models/ModerationAction');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Message = require('../models/Message');
const User = require('../models/User');

const reviewReport = async (reportId, moderatorId, { status, action, reviewNote }) => {
  const report = await Report.findById(reportId);
  if (!report) throw new Error('Report not found');
  report.status = status;
  report.action = action || 'none';
  report.reviewNote = reviewNote || '';
  report.reviewedBy = moderatorId;
  await report.save();

  await ModerationAction.create({
    moderator: moderatorId,
    actionType: 'review_report',
    targetType: 'report',
    targetId: reportId,
    reason: reviewNote,
  });

  // Execute the action
  if (action === 'delete') {
    await deleteContent(report.targetType, report.targetId, moderatorId);
  } else if (action === 'ban') {
    await banUser(report.targetId, moderatorId);
  }

  return report;
};

const deleteContent = async (targetType, targetId, moderatorId) => {
  const Model = { post: Post, comment: Comment, message: Message }[targetType];
  if (Model) {
    await Model.findByIdAndUpdate(targetId, { isDeleted: true });
    await ModerationAction.create({
      moderator: moderatorId,
      actionType: `delete_${targetType}`,
      targetType,
      targetId,
    });
  }
};

const banUser = async (userId, moderatorId) => {
  await User.findByIdAndUpdate(userId, { isBanned: true, isActive: false });
  await ModerationAction.create({
    moderator: moderatorId,
    actionType: 'ban_user',
    targetType: 'user',
    targetId: userId,
  });
};

module.exports = { reviewReport, deleteContent, banUser };
