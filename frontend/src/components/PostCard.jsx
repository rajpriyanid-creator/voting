import { useState } from 'react';
import { MessageSquare, Flag, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import VoteButtons from './VoteButtons';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function PostCard({ post, onVote, onReport }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const userVote = post.upvotes?.includes(user?._id) ? 'up' : post.downvotes?.includes(user?._id) ? 'down' : null;

  return (
    <div className="post-card" onClick={() => navigate(`/posts/${post._id}`)}>
      <div className="post-card-vote">
        <VoteButtons
          score={post.score}
          userVote={userVote}
          onVote={(dir) => { onVote?.(post._id, dir); }}
        />
      </div>
      <div className="post-card-body">
        <div className="post-card-meta">
          <div className="post-card-avatar" style={{ background: post.author?.avatarColor || '#3b82f6' }}>
            {post.author?.firstName?.[0]}{post.author?.lastName?.[0]}
          </div>
          <span className="post-card-author">{post.author?.firstName} {post.author?.lastName}</span>
          <span className="post-card-sep">•</span>
          <span className="post-card-time">{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
          {post.type === 'announcement' && <span className="badge badge-announced">Announcement</span>}
        </div>
        <h3 className="post-card-title">{post.title}</h3>
        <p className="post-card-content">{post.content?.slice(0, 250)}{post.content?.length > 250 ? '...' : ''}</p>
        <div className="post-card-actions">
          <button className="post-action-btn" onClick={(e) => { e.stopPropagation(); navigate(`/posts/${post._id}`); }}>
            <MessageSquare size={16} /> {post.commentCount} Comments
          </button>
          <button className="post-action-btn" onClick={(e) => { e.stopPropagation(); onReport?.(post._id, 'post'); }}>
            <Flag size={16} /> Report
          </button>
        </div>
      </div>
    </div>
  );
}
