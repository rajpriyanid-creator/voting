import { useState } from 'react';
import { MessageSquare, ChevronDown, ChevronUp, Flag, Trash2 } from 'lucide-react';
import VoteButtons from './VoteButtons';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function CommentThread({ comments, postId, onNewComment, onVote, onReport }) {
  const { user } = useAuth();
  const [replyTo, setReplyTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [collapsed, setCollapsed] = useState({});

  const topLevel = comments.filter((c) => !c.parentComment);

  const getReplies = (commentId) => comments.filter((c) => c.parentComment === commentId);

  const handleReply = async (parentId) => {
    if (!replyText.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.post('/comments', { postId, content: replyText, parentComment: parentId });
      onNewComment?.(res.data.data);
      setReplyText('');
      setReplyTo(null);
      toast.success('Reply posted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reply');
    } finally {
      setSubmitting(false);
    }
  };

  const renderComment = (comment, depth = 0) => {
    const userVote = comment.upvotes?.includes(user?._id) ? 'up' : comment.downvotes?.includes(user?._id) ? 'down' : null;
    const replies = getReplies(comment._id);
    const isCollapsed = collapsed[comment._id];

    return (
      <div key={comment._id} className="comment-node" style={{ marginLeft: depth > 0 ? '1.5rem' : 0 }}>
        {depth > 0 && <div className="comment-thread-line" />}
        <div className="comment-item">
          <div className="comment-vote">
            <VoteButtons score={comment.score} userVote={userVote} onVote={(dir) => onVote?.(comment._id, dir)} />
          </div>
          <div className="comment-body">
            <div className="comment-meta">
              <div className="comment-avatar" style={{ background: comment.author?.avatarColor || '#3b82f6' }}>
                {comment.author?.firstName?.[0]}
              </div>
              <span className="comment-author">{comment.author?.firstName} {comment.author?.lastName}</span>
              <span className="comment-time">{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</span>
            </div>
            <p className="comment-content">{comment.content}</p>
            <div className="comment-actions">
              <button className="post-action-btn" onClick={() => setReplyTo(replyTo === comment._id ? null : comment._id)}>
                <MessageSquare size={14} /> Reply
              </button>
              {replies.length > 0 && (
                <button className="post-action-btn" onClick={() => setCollapsed({ ...collapsed, [comment._id]: !isCollapsed })}>
                  {isCollapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                  {isCollapsed ? `Show ${replies.length} replies` : 'Hide replies'}
                </button>
              )}
              <button className="post-action-btn" onClick={() => onReport?.(comment._id, 'comment')}>
                <Flag size={14} /> Report
              </button>
            </div>
            {replyTo === comment._id && (
              <div className="comment-reply-form">
                <textarea
                  className="form-input"
                  rows={2}
                  placeholder="Write a reply..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                />
                <div className="comment-reply-actions">
                  <button className="btn btn-primary btn-sm" disabled={submitting} onClick={() => handleReply(comment._id)}>
                    {submitting ? 'Sending...' : 'Reply'}
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setReplyTo(null)}>Cancel</button>
                </div>
              </div>
            )}
          </div>
        </div>
        {!isCollapsed && replies.length > 0 && (
          <div className="comment-replies">{replies.map((r) => renderComment(r, depth + 1))}</div>
        )}
      </div>
    );
  };

  return <div className="comment-thread">{topLevel.map((c) => renderComment(c, 0))}</div>;
}
