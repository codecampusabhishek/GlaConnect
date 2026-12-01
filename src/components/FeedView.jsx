import { useState } from 'react';
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  MoreHorizontal,
  Plus,
  CalendarDays,
  MapPin,
  ChevronRight,
} from 'lucide-react';
import VerifiedBadge from './VerifiedBadge';

export default function FeedView({
  currentUser,
  users,
  stories,
  posts,
  events,
  followingIds,
  onToggleFollow,
  onToggleLike,
  onToggleSave,
  onAddComment,
  onOpenStory,
  onOpenCreate,
  onOpenPostModal,
  onOpenProfile,
  onNavigateHub,
}) {
  const [commentDrafts, setCommentDrafts] = useState({});
  const [burstPostId, setBurstPostId] = useState(null);
  const [copiedPostId, setCopiedPostId] = useState(null);

  const getUser = (id) => users.find((u) => u.id === id) || users[0];

  const handleDoubleTap = (post) => {
    if (!post.likedByMe) {
      onToggleLike(post.id);
    }
    setBurstPostId(post.id);
    setTimeout(() => setBurstPostId((prev) => (prev === post.id ? null : prev)), 760);
  };

  const handleCommentSubmit = (e, postId) => {
    e.preventDefault();
    const text = (commentDrafts[postId] || '').trim();
    if (!text) return;
    onAddComment(postId, text);
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleShare = (postId) => {
    setCopiedPostId(postId);
    setTimeout(() => setCopiedPostId(null), 1800);
  };

  const suggestedUsers = users.filter((u) => u.id !== currentUser.id).slice(0, 5);

  return (
    <div className="home-layout">
      <div className="feed-column">
        {/* Stories Bar */}
        <div className="stories-bar">
          <button
            type="button"
            className="story-item"
            onClick={() => onOpenCreate('story')}
          >
            <div className="story-ring seen" style={{ position: 'relative' }}>
              <div className="story-ring-inner">
                <img src={currentUser.avatar} alt={currentUser.username} />
              </div>
              <span
                style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: 22,
                  height: 22,
                  borderRadius: '999px',
                  background: '#0095f6',
                  color: '#fff',
                  border: '2px solid var(--bg)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <Plus size={13} strokeWidth={3} />
              </span>
            </div>
            <span className="story-username">Your story</span>
          </button>

          {stories.map((story, idx) => {
            const author = getUser(story.userId);
            return (
              <button
                key={story.id}
                type="button"
                className="story-item"
                onClick={() => onOpenStory(idx)}
              >
                <div className={`story-ring ${story.seen ? 'seen' : ''}`}>
                  <div className="story-ring-inner">
                    <img src={author.avatar} alt={author.username} />
                  </div>
                </div>
                <span className="story-username">{author.username}</span>
              </button>
            );
          })}
        </div>

        {/* Feed Posts */}
        <div className="feed-list">
          {posts.map((post) => {
            const author = getUser(post.userId);
            const draft = commentDrafts[post.id] || '';
            return (
              <article key={post.id} className="post-card">
                <div className="post-header">
                  <button
                    type="button"
                    className="post-author"
                    onClick={() => onOpenProfile(author.id)}
                  >
                    <img
                      src={author.avatar}
                      alt={author.username}
                      className="post-avatar-sm"
                    />
                    <div className="post-author-meta" style={{ textAlign: 'left' }}>
                      <span className="post-username-row">
                        {author.username}
                        {author.verified && <VerifiedBadge size={14} />}
                      </span>
                      {post.location && (
                        <span className="post-location">{post.location}</span>
                      )}
                    </div>
                  </button>

                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onOpenPostModal(post.id)}
                    aria-label="Post details"
                  >
                    <MoreHorizontal size={20} />
                  </button>
                </div>

                <div
                  className="post-media-wrap"
                  onDoubleClick={() => handleDoubleTap(post)}
                >
                  <img
                    src={post.image}
                    alt={post.caption}
                    className="post-media-img"
                    style={post.filterStyle ? { filter: post.filterStyle } : undefined}
                  />
                  {burstPostId === post.id && (
                    <div className="heart-burst">
                      <Heart size={86} fill="#ffffff" color="#ffffff" />
                    </div>
                  )}
                </div>

                <div className="post-actions">
                  <div className="post-actions-left">
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => onToggleLike(post.id)}
                      aria-label="Like"
                    >
                      <Heart
                        size={24}
                        fill={post.likedByMe ? '#ed4956' : 'none'}
                        color={post.likedByMe ? '#ed4956' : 'currentColor'}
                      />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => onOpenPostModal(post.id)}
                      aria-label="Comment"
                    >
                      <MessageCircle size={24} />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => handleShare(post.id)}
                      aria-label="Share"
                    >
                      <Send size={23} />
                    </button>
                    {copiedPostId === post.id && (
                      <span style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>
                        Link copied!
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onToggleSave(post.id)}
                    aria-label="Save"
                  >
                    <Bookmark
                      size={24}
                      fill={post.savedByMe ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>

                <div className="post-likes">
                  {post.likes.toLocaleString()} likes
                </div>

                <div className="post-caption">
                  <button
                    type="button"
                    style={{ fontWeight: 600, marginRight: 6, padding: 0 }}
                    onClick={() => onOpenProfile(author.id)}
                  >
                    {author.username}
                  </button>
                  <span>{post.caption}</span>
                </div>

                {post.comments.length > 0 && (
                  <button
                    type="button"
                    className="post-comments-toggle"
                    onClick={() => onOpenPostModal(post.id)}
                  >
                    View all {post.comments.length} comment
                    {post.comments.length > 1 ? 's' : ''}
                  </button>
                )}

                {post.comments.slice(-2).map((c) => (
                  <div key={c.id} className="post-comment-preview">
                    <strong style={{ marginRight: 6 }}>{c.username}</strong>
                    <span>{c.text}</span>
                  </div>
                ))}

                <div className="post-time">{post.timeAgo}</div>

                <form
                  className="inline-comment-form"
                  onSubmit={(e) => handleCommentSubmit(e, post.id)}
                >
                  <input
                    className="inline-comment-input"
                    type="text"
                    placeholder="Add a comment..."
                    value={draft}
                    onChange={(e) =>
                      setCommentDrafts((prev) => ({
                        ...prev,
                        [post.id]: e.target.value,
                      }))
                    }
                  />
                  {draft.trim() && (
                    <button type="submit" className="text-btn-blue">
                      Post
                    </button>
                  )}
                </form>
              </article>
            );
          })}
        </div>
      </div>

      {/* Right Rail */}
      <aside className="right-rail">
        <div className="rail-user-row">
          <button
            type="button"
            className="rail-user-left"
            onClick={() => onOpenProfile(currentUser.id)}
            style={{ textAlign: 'left' }}
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.username}
              className="rail-avatar"
            />
            <div className="rail-meta">
              <div className="rail-username">
                {currentUser.username}
                {currentUser.verified && <VerifiedBadge size={13} />}
              </div>
              <div className="rail-sub">
                {currentUser.fullName} • {currentUser.department}
              </div>
            </div>
          </button>
          <button
            type="button"
            className="text-btn-blue"
            onClick={() => onOpenProfile(currentUser.id)}
          >
            Profile
          </button>
        </div>

        {/* Upcoming GLA Events Widget */}
        <div className="campus-widget">
          <div className="campus-widget-title">
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <CalendarDays size={15} color="#0095f6" />
              Upcoming at GLA
            </span>
            <button
              type="button"
              className="text-btn-blue"
              style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center' }}
              onClick={() => onNavigateHub('events')}
            >
              All <ChevronRight size={14} />
            </button>
          </div>
          {events.slice(0, 2).map((ev) => (
            <div key={ev.id} className="mini-event-card">
              <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 3 }}>
                {ev.title}
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span>{ev.date}</span>•
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <MapPin size={10} /> {ev.venue.split('&')[0]}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Suggested GLA Peers & Clubs */}
        <div className="rail-section-head">
          <span>Suggested for you at GLA</span>
          <button
            type="button"
            style={{ fontSize: 12, fontWeight: 600 }}
            onClick={() => onNavigateHub('clubs')}
          >
            Clubs
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {suggestedUsers.map((u) => {
            const isFollowing = followingIds.includes(u.id);
            return (
              <div key={u.id} className="rail-user-row">
                <button
                  type="button"
                  className="rail-user-left"
                  onClick={() => onOpenProfile(u.id)}
                  style={{ textAlign: 'left' }}
                >
                  <img
                    src={u.avatar}
                    alt={u.username}
                    className="rail-avatar"
                    style={{ width: 38, height: 38 }}
                  />
                  <div className="rail-meta">
                    <div className="rail-username">
                      {u.username}
                      {u.verified && <VerifiedBadge size={13} />}
                    </div>
                    <div className="rail-sub">
                      {u.isClub ? 'Official GLA Club' : `${u.department} • ${u.year}`}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  className="text-btn-blue"
                  style={{
                    color: isFollowing ? 'var(--text-secondary)' : 'var(--accent)',
                  }}
                  onClick={() => onToggleFollow(u.id)}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
              </div>
            );
          })}
        </div>

        <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5 }}>
          GlaConnect • Verified <strong>@gla.ac.in</strong> Campus Network
          <br />
          Events • Clubs • Notices • Direct • Reels
        </div>
      </aside>
    </div>
  );
}
