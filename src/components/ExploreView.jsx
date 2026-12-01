import { useState } from 'react';
import { Search, Heart, MessageCircle } from 'lucide-react';
import VerifiedBadge from './VerifiedBadge';

const TRENDING_TAGS = ['All', '#Spandan2026', '#DatumGLA', '#GLACampus', '#GLASports', '#Technovanza'];

export default function ExploreView({
  posts,
  users,
  followingIds,
  onToggleFollow,
  onOpenPostModal,
  onOpenProfile,
}) {
  const [query, setQuery] = useState('');
  const [activeTag, setActiveTag] = useState('All');

  const q = query.trim().toLowerCase();

  const matchingUsers = q
    ? users.filter(
        (u) =>
          u.username.toLowerCase().includes(q) ||
          u.fullName.toLowerCase().includes(q) ||
          u.department.toLowerCase().includes(q)
      )
    : [];

  const filteredPosts = posts.filter((p) => {
    const author = users.find((u) => u.id === p.userId);
    const matchesTag =
      activeTag === 'All' ||
      p.caption.toLowerCase().includes(activeTag.toLowerCase());
    const matchesQuery =
      !q ||
      p.caption.toLowerCase().includes(q) ||
      (p.location && p.location.toLowerCase().includes(q)) ||
      (author && author.username.toLowerCase().includes(q));
    return matchesTag && matchesQuery;
  });

  return (
    <div className="page-container">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          background: 'var(--bg-input)',
          border: '1px solid var(--border-strong)',
          borderRadius: 10,
          padding: '10px 14px',
          marginBottom: 14,
        }}
      >
        <Search size={18} color="var(--text-secondary)" />
        <input
          type="text"
          placeholder="Search GLA students, clubs, locations, #hashtags..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            fontSize: 14,
          }}
        />
      </div>

      <div className="hub-tabs" style={{ marginBottom: 18 }}>
        {TRENDING_TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            className={`hub-tab ${activeTag === tag ? 'active' : ''}`}
            onClick={() => setActiveTag(tag)}
          >
            {tag}
          </button>
        ))}
      </div>

      {matchingUsers.length > 0 && (
        <div
          style={{
            marginBottom: 20,
            border: '1px solid var(--border)',
            borderRadius: 12,
            padding: 12,
            background: 'var(--bg-elevated)',
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 10 }}>
            CAMPUS ACCOUNTS ({matchingUsers.length})
          </div>
          <div style={{ display: 'grid', gap: 10 }}>
            {matchingUsers.map((u) => {
              const isFollowing = followingIds.includes(u.id);
              return (
                <div key={u.id} className="rail-user-row">
                  <button
                    type="button"
                    className="rail-user-left"
                    onClick={() => onOpenProfile(u.id)}
                    style={{ textAlign: 'left' }}
                  >
                    <img src={u.avatar} alt={u.username} className="rail-avatar" />
                    <div className="rail-meta">
                      <div className="rail-username">
                        {u.username}
                        {u.verified && <VerifiedBadge size={13} />}
                      </div>
                      <div className="rail-sub">
                        {u.fullName} • {u.department}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    className={isFollowing ? 'btn-secondary' : 'btn-primary'}
                    style={{ padding: '6px 14px', fontSize: 13 }}
                    onClick={() => onToggleFollow(u.id)}
                  >
                    {isFollowing ? 'Following' : 'Follow'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="explore-grid">
        {filteredPosts.map((post) => (
          <div
            key={post.id}
            className="explore-tile"
            onClick={() => onOpenPostModal(post.id)}
          >
            <img
              src={post.image}
              alt={post.caption}
              style={post.filterStyle ? { filter: post.filterStyle } : undefined}
            />
            <div className="explore-overlay">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Heart size={18} fill="#fff" /> {post.likes}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <MessageCircle size={18} fill="#fff" /> {post.comments.length}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
