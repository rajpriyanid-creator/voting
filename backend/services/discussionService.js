const DiscussionRoom = require('../models/DiscussionRoom');
const Post = require('../models/Post');
const Election = require('../models/Election');

const createRoomForElection = async (election) => {
  const existing = await DiscussionRoom.findOne({ election: election._id });
  if (existing) return existing;

  const room = new DiscussionRoom({
    election: election._id,
    title: `Discussion: ${election.title}`,
    description: `Open discussion for the "${election.title}" election.`,
  });
  await room.save();

  election.discussionRoom = room._id;
  await election.save();

  return room;
};

const lockRoom = async (roomId) => {
  return DiscussionRoom.findByIdAndUpdate(roomId, { isLocked: true }, { new: true });
};

const unlockRoom = async (roomId) => {
  return DiscussionRoom.findByIdAndUpdate(roomId, { isLocked: false }, { new: true });
};

const pinPost = async (roomId, postId) => {
  await Post.findByIdAndUpdate(postId, { isPinned: true });
  return DiscussionRoom.findByIdAndUpdate(
    roomId,
    { $addToSet: { pinnedPosts: postId } },
    { new: true }
  );
};

const unpinPost = async (roomId, postId) => {
  await Post.findByIdAndUpdate(postId, { isPinned: false });
  return DiscussionRoom.findByIdAndUpdate(
    roomId,
    { $pull: { pinnedPosts: postId } },
    { new: true }
  );
};

module.exports = { createRoomForElection, lockRoom, unlockRoom, pinPost, unpinPost };
