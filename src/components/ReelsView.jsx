import { useState } from 'react';
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Music2,
} from 'lucide-react';
import VerifiedBadge from './VerifiedBadge';

export default function ReelsView({
  reels,
  users,
  followingIds,
  onToggleFollow,
  onToggleReelLike,
  onToggleReelSave,
  onOpenProfile,
}) {
  const [muted, setMuted] = useState(true);
  const [pausedMap, setPausedMap] = useState({});

  const getUser = (id) => users.find((u) => u.id === id) || users[0];

  const togglePlay = (id) => {
    setPausedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="reels-container">
      {reels.map((reel) => {
        const author = getUser(reel.userId);
        const isPaused = !!pausedMap[reel.id];
        const isFollowing = followingIds.includes(author.id);

        return (
          <div key={reel.id} className="reel-card">
            <img
              src={reel.visual}
              alt={reel.title}
              className="reel-visual"
              style={{
                transform: isPaused ? 'scale(1)' : 'scale(1.03)',
                transition: 'transform 3s ease',
              }}
            />

            <div className="reel-overlay">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: 15 }}>Campus Reels</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    onClick={() => togglePlay(reel.id)}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '999px',
                      background: 'rgba(0,0,0,0.45)',
                      color: '#fff',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                    aria-label="Play or pause"
                  >
                    {isPaused ? <Play size={16} /> : <Pause size={16} />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMuted((m) => !m)}
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '999px',
                      background: 'rgba(0,0,0,0.45)',
                      color: '#fff',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                    aria-label="Mute or unmute"
                  >
                    {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  </button>
                </div>
              </div>

              <div className="reel-bottom">
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      marginBottom: 8,
                    }}
                  >
                    <button
                      type="button"
                      style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                      onClick={() => onOpenProfile(author.id)}
                    >
                      <img
                        src={author.avatar}
                        alt={author.username}
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: '999px',
                          border: '2px solid #fff',
                        }}
                      />
                      <span style={{ fontWeight: 700, fontSize: 14 }}>{author.username}</span>
                      {author.verified && <VerifiedBadge size={14} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFollow(author.id)}
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        padding: '4px 10px',
                        borderRadius: 6,
                        border: '1px solid rgba(255,255,255,0.65)',
                        color: '#fff',
                      }}
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </button>
                  </div>

                  <p style={{ fontSize: 13, margin: '0 0 8px', lineHeight: 1.4 }}>
                    {reel.caption}
                  </p>

                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12,
                      background: 'rgba(0,0,0,0.45)',
                      padding: '4px 10px',
                      borderRadius: 999,
                    }}
                  >
                    <Music2 size={12} />
                    <span>{reel.audio}</span>
                  </div>
                </div>

                <div className="reel-actions">
                  <button
                    type="button"
                    className="reel-action-btn"
                    onClick={() => onToggleReelLike(reel.id)}
                  >
                    <Heart
                      size={26}
                      fill={reel.likedByMe ? '#ed4956' : 'none'}
                      color={reel.likedByMe ? '#ed4956' : '#fff'}
                    />
                    <span>{reel.likes}</span>
                  </button>

                  <button type="button" className="reel-action-btn">
                    <MessageCircle size={26} />
                    <span>{reel.commentsCount}</span>
                  </button>

                  <button type="button" className="reel-action-btn">
                    <Send size={24} />
                    <span>Share</span>
                  </button>

                  <button
                    type="button"
                    className="reel-action-btn"
                    onClick={() => onToggleReelSave(reel.id)}
                  >
                    <Bookmark
                      size={25}
                      fill={reel.savedByMe ? '#fff' : 'none'}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
