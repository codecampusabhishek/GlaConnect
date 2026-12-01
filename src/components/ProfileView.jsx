import { useState } from 'react';
import { Grid3X3, Bookmark, UserCheck, Heart, MessageCircle, Mail, X } from 'lucide-react';
import VerifiedBadge from './VerifiedBadge';
import { GLA_DEPARTMENTS, GLA_YEARS } from '../data/campusData';

export default function ProfileView({
  profileUser,
  currentUser,
  posts,
  followingIds,
  onToggleFollow,
  onOpenPostModal,
  onUpdateProfile,
  onStartMessage,
}) {
  const [tab, setTab] = useState('posts'); // 'posts' | 'saved' | 'tagged'
  const [editing, setEditing] = useState(false);

  const [fullName, setFullName] = useState(profileUser.fullName);
  const [bio, setBio] = useState(profileUser.bio);
  const [department, setDepartment] = useState(profileUser.department);
  const [year, setYear] = useState(profileUser.year);

  const isMe = profileUser.id === currentUser.id;
  const isFollowing = followingIds.includes(profileUser.id);

  const userPosts = posts.filter((p) => p.userId === profileUser.id);
  const savedPosts = posts.filter((p) => p.savedByMe);
  const taggedPosts = posts.filter((p) =>
    p.caption.toLowerCase().includes(profileUser.username.split('.')[0].toLowerCase())
  );

  const visiblePosts =
    tab === 'posts' ? userPosts : tab === 'saved' ? savedPosts : taggedPosts;

  const handleSaveEdit = (e) => {
    e.preventDefault();
    onUpdateProfile({
      fullName: fullName.trim() || profileUser.fullName,
      bio: bio.trim(),
      department,
      year,
    });
    setEditing(false);
  };

  return (
    <div className="page-container">
      <div className="profile-header">
        <div className="profile-avatar-lg">
          <img src={profileUser.avatar} alt={profileUser.username} />
        </div>

        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              marginBottom: 10,
            }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: 21,
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              {profileUser.username}
              {profileUser.verified && <VerifiedBadge size={17} />}
            </h2>

            {isMe ? (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setFullName(profileUser.fullName);
                  setBio(profileUser.bio);
                  setDepartment(profileUser.department);
                  setYear(profileUser.year);
                  setEditing(true);
                }}
              >
                Edit profile
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className={isFollowing ? 'btn-secondary' : 'btn-primary'}
                  onClick={() => onToggleFollow(profileUser.id)}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onStartMessage(profileUser.id)}
                >
                  Message
                </button>
              </>
            )}

            <span className="campus-pill" style={{ fontSize: 11 }}>
              <Mail size={11} style={{ marginRight: 4, verticalAlign: 'middle' }} />
              {profileUser.email}
            </span>
          </div>

          <div className="profile-stats">
            <span>
              <strong>{userPosts.length}</strong> posts
            </span>
            <span>
              <strong>
                {profileUser.followers + (!isMe && isFollowing ? 1 : 0)}
              </strong>{' '}
              followers
            </span>
            <span>
              <strong>
                {isMe ? followingIds.length : profileUser.following}
              </strong>{' '}
              following
            </span>
          </div>

          <div style={{ fontSize: 14, lineHeight: 1.5 }}>
            <div style={{ fontWeight: 700 }}>{profileUser.fullName}</div>
            <div style={{ color: 'var(--accent)', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
              {profileUser.department} • {profileUser.year}
            </div>
            <div>{profileUser.bio}</div>
          </div>

          {profileUser.highlights?.length > 0 && (
            <div style={{ display: 'flex', gap: 14, marginTop: 18, flexWrap: 'wrap' }}>
              {profileUser.highlights.map((h) => (
                <div
                  key={h}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: '999px',
                      border: '1px solid var(--border-strong)',
                      background: 'var(--bg-elevated)',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 12,
                      fontWeight: 700,
                      color: 'var(--accent)',
                    }}
                  >
                    #{h.slice(0, 3)}
                  </div>
                  <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{h}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="profile-tabs">
        <button
          type="button"
          className={`profile-tab-btn ${tab === 'posts' ? 'active' : ''}`}
          onClick={() => setTab('posts')}
        >
          <Grid3X3 size={14} /> POSTS
        </button>
        {isMe && (
          <button
            type="button"
            className={`profile-tab-btn ${tab === 'saved' ? 'active' : ''}`}
            onClick={() => setTab('saved')}
          >
            <Bookmark size={14} /> SAVED
          </button>
        )}
        <button
          type="button"
          className={`profile-tab-btn ${tab === 'tagged' ? 'active' : ''}`}
          onClick={() => setTab('tagged')}
        >
          <UserCheck size={14} /> TAGGED
        </button>
      </div>

      {visiblePosts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 50, color: 'var(--text-secondary)', fontSize: 14 }}>
          No posts in this tab yet.
        </div>
      ) : (
        <div className="explore-grid">
          {visiblePosts.map((post) => (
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
      )}

      {/* Edit Profile Modal */}
      {editing && (
        <div className="modal-backdrop" onClick={() => setEditing(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span>Edit GLA Campus Profile</span>
              <button type="button" onClick={() => setEditing(false)}>
                <X size={20} />
              </button>
            </div>
            <form
              onSubmit={handleSaveEdit}
              style={{ padding: 18, display: 'grid', gap: 12 }}
            >
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>
                  Verified Campus Email (Locked)
                </div>
                <input className="input-field" value={profileUser.email} disabled />
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>
                  Full Name
                </div>
                <input
                  className="input-field"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <select
                  className="input-field"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                >
                  {GLA_DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
                <select
                  className="input-field"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                >
                  {GLA_YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>
                  Bio
                </div>
                <textarea
                  className="input-field"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary">
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
