import { useEffect, useRef, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Send } from 'lucide-react';
import VerifiedBadge from './VerifiedBadge';

export default function StoryModal({
  stories,
  activeIndex,
  users,
  onClose,
  onSelectIndex,
  onMarkSeen,
  onReplyToStory,
}) {
  const [progress, setProgress] = useState(0);
  const [reply, setReply] = useState('');
  const [sentNotice, setSentNotice] = useState(false);

  const story = stories[activeIndex];
  const author = users.find((u) => u.id === story?.userId) || users[0];

  const callbacksRef = useRef({ onClose, onSelectIndex, onMarkSeen });

  useEffect(() => {
    callbacksRef.current = { onClose, onSelectIndex, onMarkSeen };
  }, [onClose, onSelectIndex, onMarkSeen]);

  useEffect(() => {
    if (!story) return;
    callbacksRef.current.onMarkSeen(story.id);
    const interval = setInterval(() => {
      setProgress((prev) => Math.min(100, prev + 2));
    }, 100);
    return () => clearInterval(interval);
  }, [story]);

  useEffect(() => {
    if (progress < 100) return;
    if (activeIndex < stories.length - 1) {
      callbacksRef.current.onSelectIndex(activeIndex + 1);
    } else {
      callbacksRef.current.onClose();
    }
  }, [progress, activeIndex, stories.length]);

  if (!story) return null;

  const sendReply = (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    onReplyToStory(author.id, `Replied to your story: "${reply.trim()}"`);
    setReply('');
    setSentNotice(true);
    setTimeout(() => setSentNotice(false), 1600);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 410,
          aspectRatio: '9 / 16',
          borderRadius: 16,
          overflow: 'hidden',
          background: '#000',
          boxShadow: 'var(--shadow)',
        }}
      >
        <img
          src={story.image}
          alt={story.caption}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />

        {/* Progress Bars */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            right: 12,
            display: 'flex',
            gap: 4,
            zIndex: 5,
          }}
        >
          {stories.map((s, i) => (
            <div
              key={s.id}
              style={{
                flex: 1,
                height: 3,
                borderRadius: 99,
                background: 'rgba(255,255,255,0.3)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width:
                    i < activeIndex ? '100%' : i === activeIndex ? `${progress}%` : '0%',
                  background: '#fff',
                  transition: 'width 0.1s linear',
                }}
              />
            </div>
          ))}
        </div>

        {/* Author Header */}
        <div
          style={{
            position: 'absolute',
            top: 24,
            left: 14,
            right: 14,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            color: '#fff',
            zIndex: 5,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img
              src={author.avatar}
              alt={author.username}
              style={{ width: 34, height: 34, borderRadius: '999px', objectFit: 'cover' }}
            />
            <span style={{ fontWeight: 700, fontSize: 14 }}>{author.username}</span>
            {author.verified && <VerifiedBadge size={14} />}
            <span style={{ fontSize: 12, opacity: 0.8 }}>{story.timeAgo}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ color: '#fff', padding: 4 }}
            aria-label="Close story"
          >
            <X size={22} />
          </button>
        </div>

        {/* Prev / Next Navigation Buttons */}
        {activeIndex > 0 && (
          <button
            type="button"
            onClick={() => onSelectIndex(activeIndex - 1)}
            style={{
              position: 'absolute',
              left: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              width: 34,
              height: 34,
              borderRadius: '999px',
              background: 'rgba(0,0,0,0.45)',
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
              zIndex: 5,
            }}
          >
            <ChevronLeft size={20} />
          </button>
        )}
        {activeIndex < stories.length - 1 && (
          <button
            type="button"
            onClick={() => onSelectIndex(activeIndex + 1)}
            style={{
              position: 'absolute',
              right: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              width: 34,
              height: 34,
              borderRadius: '999px',
              background: 'rgba(0,0,0,0.45)',
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
              zIndex: 5,
            }}
          >
            <ChevronRight size={20} />
          </button>
        )}

        {/* Bottom Caption & Reply */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            padding: '28px 14px 14px',
            background: 'linear-gradient(to top, rgba(0,0,0,0.86), transparent)',
            color: '#fff',
            zIndex: 5,
          }}
        >
          {story.caption && (
            <p style={{ fontSize: 13, margin: '0 0 10px', lineHeight: 1.4 }}>
              {story.caption}
            </p>
          )}
          {sentNotice && (
            <div style={{ fontSize: 12, color: '#4ade80', marginBottom: 6 }}>
              Sent to {author.username} in Direct!
            </div>
          )}
          <form onSubmit={sendReply} style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              placeholder={`Reply to ${author.username}...`}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              style={{
                flex: 1,
                background: 'rgba(255,255,255,0.14)',
                border: '1px solid rgba(255,255,255,0.35)',
                borderRadius: 999,
                padding: '9px 14px',
                color: '#fff',
                outline: 'none',
                fontSize: 13,
              }}
            />
            <button
              type="submit"
              style={{
                width: 38,
                height: 38,
                borderRadius: '999px',
                background: 'rgba(255,255,255,0.18)',
                color: '#fff',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
