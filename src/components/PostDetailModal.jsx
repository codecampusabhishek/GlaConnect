import { useState } from 'react';
import { X, Heart, MessageCircle, Send, Bookmark } from 'lucide-react';
import VerifiedBadge from './VerifiedBadge';

export default function PostDetailModal({
  post,
  users,
  onClose,
  onToggleLike,
  onToggleSave,
  onAddComment,
  onOpenProfile,
}) {
  const [text, setText] = useState('');
  if (!post) return null;

  const author = users.find((u) => u.id === post.userId) || users[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAddComment(post.id, text.trim());
    setText('');
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card wide"
        onClick={(e) => e.stopPropagation()}
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          overflow: 'hidden',
        }}
      >
        <div style={{ background: '#000', display: 'grid', placeItems: 'center' }}>
          <img
            src={post.image}
            alt={post.caption}
            style={{
              width: '100%',
              height: '100%',
              maxHeight: 540,
              objectFit: 'cover',
              display: 'block',
              filter: post.filterStyle || undefined,
            }}
          />
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            maxHeight: 540,
            background: 'var(--bg-elevated)',
          }}
        >
          <div className="modal-header">
            <button
              type="button"
              style={{ display: 'flex', alignItems: 'center', gap: 10 }}
              onClick={() => {
                onClose();
                onOpenProfile(author.id);
              }}
            >
              <img
                src={author.avatar}
                alt={author.username}
                className="post-avatar-sm"
              />
              <div style={{ textAlign: 'left' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 14 }}>
                  {author.username}
                  {author.verified && <VerifiedBadge size={13} />}
                </div>
                {post.location && (
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 400 }}>
                    {post.location}
                  </div>
                )}
              </div>
            </button>
            <button type="button" onClick={onClose} aria-label="Close">
              <X size={20} />
            </button>
          </div>

          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            <div style={{ fontSize: 14, lineHeight: 1.45 }}>
              <strong style={{ marginRight: 6 }}>{author.username}</strong>
              {post.caption}
            </div>

            <div style={{ height: 1, background: 'var(--border)' }} />

            {post.comments.length === 0 ? (
              <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                No comments yet. Start the campus conversation!
              </div>
            ) : (
              post.comments.map((c) => (
                <div key={c.id} style={{ fontSize: 14, lineHeight: 1.4 }}>
                  <strong style={{ marginRight: 6 }}>{c.username}</strong>
                  <span>{c.text}</span>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                    {c.timeAgo}
                  </div>
                </div>
              ))
            )}
          </div>

          <div style={{ padding: '10px 16px', borderTop: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <div style={{ display: 'flex', gap: 14 }}>
                <button type="button" className="icon-btn" onClick={() => onToggleLike(post.id)}>
                  <Heart
                    size={22}
                    fill={post.likedByMe ? '#ed4956' : 'none'}
                    color={post.likedByMe ? '#ed4956' : 'currentColor'}
                  />
                </button>
                <MessageCircle size={22} />
                <Send size={21} />
              </div>
              <button type="button" className="icon-btn" onClick={() => onToggleSave(post.id)}>
                <Bookmark size={22} fill={post.savedByMe ? 'currentColor' : 'none'} />
              </button>
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>
              {post.likes.toLocaleString()} likes
            </div>
            <form onSubmit={handleSubmit} className="inline-comment-form" style={{ marginTop: 0 }}>
              <input
                className="inline-comment-input"
                type="text"
                placeholder="Add a comment..."
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              {text.trim() && (
                <button type="submit" className="text-btn-blue">
                  Post
                </button>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
