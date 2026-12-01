import { Bell, Heart, CalendarDays, UserPlus, MessageCircle, CheckCheck } from 'lucide-react';

export default function NotificationsView({
  notifications,
  users,
  onMarkAllRead,
  onOpenProfile,
  onNavigateHub,
}) {
  const getUser = (id) => users.find((u) => u.id === id) || users[0];

  const getIcon = (type) => {
    if (type === 'like') return <Heart size={16} fill="#ed4956" color="#ed4956" />;
    if (type === 'event') return <CalendarDays size={16} color="#0095f6" />;
    if (type === 'follow') return <UserPlus size={16} color="#22c55e" />;
    return <MessageCircle size={16} color="#a855f7" />;
  };

  return (
    <div className="page-container" style={{ maxWidth: 660 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 18,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Bell size={22} />
          <h2 style={{ margin: 0, fontSize: 22 }}>Notifications</h2>
        </div>
        <button
          type="button"
          className="btn-secondary"
          style={{ fontSize: 12, padding: '6px 12px' }}
          onClick={onMarkAllRead}
        >
          <CheckCheck size={14} /> Mark all read
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {notifications.map((n) => {
          const actor = getUser(n.userId);
          return (
            <div
              key={n.id}
              className="campus-card"
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                padding: '12px 14px',
                borderColor: n.unread ? 'rgba(0, 149, 246, 0.45)' : 'var(--border)',
              }}
            >
              <button
                type="button"
                onClick={() => onOpenProfile(actor.id)}
                style={{ position: 'relative', flexShrink: 0 }}
              >
                <img
                  src={actor.avatar}
                  alt={actor.username}
                  style={{ width: 44, height: 44, borderRadius: '999px', objectFit: 'cover' }}
                />
                <span
                  style={{
                    position: 'absolute',
                    bottom: -2,
                    right: -2,
                    background: 'var(--bg-elevated)',
                    borderRadius: '999px',
                    padding: 2,
                  }}
                >
                  {getIcon(n.type)}
                </span>
              </button>

              <div style={{ flex: 1, fontSize: 14, lineHeight: 1.4 }}>
                <button
                  type="button"
                  style={{ fontWeight: 700, marginRight: 6, padding: 0 }}
                  onClick={() => onOpenProfile(actor.id)}
                >
                  {actor.username}
                </button>
                <span>{n.text}</span>
                <span style={{ color: 'var(--text-muted)', marginLeft: 6, fontSize: 12 }}>
                  {n.time}
                </span>
              </div>

              {n.type === 'event' && (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ fontSize: 12, padding: '6px 12px' }}
                  onClick={() => onNavigateHub('events')}
                >
                  View Event
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
