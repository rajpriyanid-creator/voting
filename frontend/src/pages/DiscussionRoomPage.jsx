import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MessageSquare, Hash, Lock, Unlock, Pin, TrendingUp, Clock, ThumbsUp, Search, Plus } from 'lucide-react';
import api from '../api/axios';
import AppLayout from '../components/AppLayout';
import PostCard from '../components/PostCard';
import ChatPanel from '../components/ChatPanel';
import ReportModal from '../components/ReportModal';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

export default function DiscussionRoomPage() {
  const { electionId } = useParams();
  const { user } = useAuth();
  const { socket } = useSocket();
  const [room, setRoom] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('posts');
  const [sort, setSort] = useState('newest');
  const [search, setSearch] = useState('');
  const [showNewPost, setShowNewPost] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reportTarget, setReportTarget] = useState(null);

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const res = await api.get(`/discussions/${electionId}`);
        setRoom(res.data.data);
        const postRes = await api.get(`/posts?room=${res.data.data._id}&sort=${sort}&search=${search}`);
        setPosts(postRes.data.data || []);
      } catch (err) {
        toast.error('Discussion not available.');
      } finally { setLoading(false); }
    };
    fetchRoom();
  }, [electionId, sort, search]);

  useEffect(() => {
    if (!socket || !room) return;
    const handler = (newPost) => {
      setPosts((prev) => [newPost, ...prev]);
    };
    socket.on('new:post', handler);
    return () => socket.off('new:post', handler);
  }, [socket, room]);

  const handleCreatePost = async () => {
    if (!newTitle.trim() || !newContent.trim()) return;
    setSubmitting(true);
    try {
      await api.post('/posts', { roomId: room._id, title: newTitle, content: newContent });
      setNewTitle(''); setNewContent(''); setShowNewPost(false);
      toast.success('Post created!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create post.');
    } finally { setSubmitting(false); }
  };

  const handleVotePost = async (postId, direction) => {
    try {
      const res = await api.post(`/posts/${postId}/vote`, { direction });
      setPosts((prev) => prev.map((p) => p._id === postId ? {
        ...p,
        score: res.data.data.score,
        upvotes: direction === 'up' ? [...(p.upvotes || []), user._id] : (p.upvotes || []).filter(id => id !== user._id),
        downvotes: direction === 'down' ? [...(p.downvotes || []), user._id] : (p.downvotes || []).filter(id => id !== user._id),
      } : p));
    } catch {}
  };

  if (loading) return <AppLayout><Loader /></AppLayout>;
  if (!room) return <AppLayout><div className="empty-state"><div className="empty-icon">💬</div><h3>No Discussion Available</h3><p>This election doesn't have a discussion room yet.</p></div></AppLayout>;

  return (
    <AppLayout>
      <div className="discussion-header">
        <div>
          <div className="discussion-header-top">
            <Hash size={24} className="discussion-hash" />
            <h1>{room.title}</h1>
            {room.isLocked && <span className="badge badge-cancelled"><Lock size={12} /> Locked</span>}
          </div>
          <p className="text-muted">{room.description}</p>
        </div>
        <Link to={`/elections/${electionId}`} className="btn btn-secondary">← Back to Election</Link>
      </div>

      <div className="discussion-tabs">
        <button className={`discussion-tab ${tab === 'posts' ? 'active' : ''}`} onClick={() => setTab('posts')}>
          <MessageSquare size={16} /> Posts ({room.postCount})
        </button>
        <button className={`discussion-tab ${tab === 'chat' ? 'active' : ''}`} onClick={() => setTab('chat')}>
          <Hash size={16} /> Live Chat ({room.messageCount})
        </button>
      </div>

      {tab === 'posts' && (
        <div className="discussion-posts">
          <div className="discussion-toolbar">
            <div className="discussion-sort-group">
              <button className={`sort-btn ${sort === 'newest' ? 'active' : ''}`} onClick={() => setSort('newest')}><Clock size={14} /> New</button>
              <button className={`sort-btn ${sort === 'top' ? 'active' : ''}`} onClick={() => setSort('top')}><ThumbsUp size={14} /> Top</button>
              <button className={`sort-btn ${sort === 'trending' ? 'active' : ''}`} onClick={() => setSort('trending')}><TrendingUp size={14} /> Trending</button>
            </div>
            <div className="discussion-search">
              <Search size={16} />
              <input className="form-input" placeholder="Search posts..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            {!room.isLocked && (
              <button className="btn btn-primary" onClick={() => setShowNewPost(!showNewPost)}>
                <Plus size={16} /> New Post
              </button>
            )}
          </div>

          {showNewPost && (
            <div className="new-post-form card-elevated fade-in">
              <h3>Create a Post</h3>
              <div className="form-group">
                <input className="form-input" placeholder="Post title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
              </div>
              <div className="form-group">
                <textarea className="form-input" rows={4} placeholder="What's on your mind?" value={newContent} onChange={(e) => setNewContent(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button className="btn btn-primary" onClick={handleCreatePost} disabled={submitting}>{submitting ? 'Posting...' : 'Post'}</button>
                <button className="btn btn-secondary" onClick={() => setShowNewPost(false)}>Cancel</button>
              </div>
            </div>
          )}

          {posts.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">📝</div><h3>No Posts Yet</h3><p>Be the first to start a discussion!</p></div>
          ) : (
            posts.map((p) => (
              <PostCard key={p._id} post={p} onVote={handleVotePost} onReport={(id, type) => setReportTarget({ id, type })} />
            ))
          )}
        </div>
      )}

      {tab === 'chat' && <ChatPanel roomId={room._id} isLocked={room.isLocked} />}

      {reportTarget && (
        <ReportModal targetId={reportTarget.id} targetType={reportTarget.type} onClose={() => setReportTarget(null)} />
      )}
    </AppLayout>
  );
}
