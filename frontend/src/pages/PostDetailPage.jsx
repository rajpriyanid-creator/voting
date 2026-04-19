import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MessageSquare } from 'lucide-react';
import api from '../api/axios';
import AppLayout from '../components/AppLayout';
import VoteButtons from '../components/VoteButtons';
import CommentThread from '../components/CommentThread';
import ReportModal from '../components/ReportModal';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';

export default function PostDetailPage() {
  const { postId } = useParams();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reportTarget, setReportTarget] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [postRes, commentRes] = await Promise.all([
          api.get(`/posts/${postId}`),
          api.get(`/comments?post=${postId}`),
        ]);
        setPost(postRes.data.data);
        setComments(commentRes.data.data || []);
      } catch { toast.error('Post not found.'); }
      finally { setLoading(false); }
    };
    fetch();
  }, [postId]);

  const handleVotePost = async (direction) => {
    try {
      const res = await api.post(`/posts/${postId}/vote`, { direction });
      setPost((p) => ({ ...p, score: res.data.data.score }));
    } catch {}
  };

  const handleVoteComment = async (commentId, direction) => {
    try {
      const res = await api.post(`/comments/${commentId}/vote`, { direction });
      setComments((prev) => prev.map((c) => c._id === commentId ? { ...c, score: res.data.data.score } : c));
    } catch {}
  };

  const handleNewComment = async () => {
    if (!commentText.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.post('/comments', { postId, content: commentText });
      setComments((prev) => [...prev, res.data.data]);
      setCommentText('');
      setPost((p) => ({ ...p, commentCount: (p.commentCount || 0) + 1 }));
      toast.success('Comment posted!');
    } catch (err) {
      toast.error('Failed to comment.');
    } finally { setSubmitting(false); }
  };

  if (loading) return <AppLayout><Loader /></AppLayout>;
  if (!post) return <AppLayout><div className="empty-state"><h3>Post not found</h3></div></AppLayout>;

  const userVote = post.upvotes?.includes(user?._id) ? 'up' : post.downvotes?.includes(user?._id) ? 'down' : null;

  return (
    <AppLayout>
      <div className="post-detail">
        <Link to={`/discussions/${post.room}`} className="btn btn-ghost" style={{ marginBottom: '1rem' }}>
          <ArrowLeft size={16} /> Back to Discussion
        </Link>

        <div className="post-detail-card card-elevated">
          <div className="post-detail-vote">
            <VoteButtons score={post.score} userVote={userVote} onVote={handleVotePost} />
          </div>
          <div className="post-detail-body">
            <div className="post-card-meta">
              <div className="post-card-avatar" style={{ background: post.author?.avatarColor || '#3b82f6' }}>
                {post.author?.firstName?.[0]}{post.author?.lastName?.[0]}
              </div>
              <span className="post-card-author">{post.author?.firstName} {post.author?.lastName}</span>
              <span className="post-card-sep">•</span>
              <span className="post-card-time">{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
            </div>
            <h1 className="post-detail-title">{post.title}</h1>
            <div className="post-detail-content">{post.content}</div>
          </div>
        </div>

        {/* New comment form */}
        <div className="post-comment-form card-elevated">
          <h4><MessageSquare size={18} /> Add a Comment</h4>
          <textarea className="form-input" rows={3} placeholder="Share your thoughts..." value={commentText} onChange={(e) => setCommentText(e.target.value)} />
          <button className="btn btn-primary" onClick={handleNewComment} disabled={submitting} style={{ marginTop: '0.75rem' }}>
            {submitting ? 'Posting...' : 'Comment'}
          </button>
        </div>

        {/* Comments */}
        <div className="post-comments-section">
          <h3 style={{ marginBottom: '1rem' }}>{post.commentCount || 0} Comments</h3>
          <CommentThread
            comments={comments}
            postId={postId}
            onNewComment={(c) => setComments((prev) => [...prev, c])}
            onVote={handleVoteComment}
            onReport={(id, type) => setReportTarget({ id, type })}
          />
        </div>
      </div>

      {reportTarget && (
        <ReportModal targetId={reportTarget.id} targetType={reportTarget.type} onClose={() => setReportTarget(null)} />
      )}
    </AppLayout>
  );
}
