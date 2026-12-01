import { useState } from 'react';
import { Send, Smile, MessageSquarePlus, ArrowLeft } from 'lucide-react';
import VerifiedBadge from './VerifiedBadge';

export default function MessagesView({
  currentUser,
  users,
  chats,
  activeChatUserId,
  onSelectChatUser,
  onSendMessage,
}) {
  const [draft, setDraft] = useState('');
  const [showNewPicker, setShowNewPicker] = useState(false);

  const selectedId = activeChatUserId || chats[0]?.userId || users[1]?.id;
  const activeThread = chats.find((c) => c.userId === selectedId);
  const peer = users.find((u) => u.id === selectedId) || users[1];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!draft.trim() || !peer) return;
    onSendMessage(peer.id, draft.trim());
    setDraft('');
  };

  const quickUsers = users.filter((u) => u.id !== currentUser.id);

  return (
    <div className="messages-shell">
      {/* Left Threads List */}
      <div className="chat-list-pane">
        <div className="chat-list-header">
          <span>{currentUser.username}</span>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setShowNewPicker((v) => !v)}
            title="New campus message"
          >
            <MessageSquarePlus size={20} />
          </button>
        </div>

        {showNewPicker && (
          <div
            style={{
              padding: 10,
              borderBottom: '1px solid var(--border)',
              background: 'var(--bg-elevated)',
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 6 }}>
              START CHAT WITH GLA MEMBER
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {quickUsers.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  className="hub-tab"
                  style={{ padding: '4px 10px', fontSize: 12 }}
                  onClick={() => {
                    onSelectChatUser(u.id);
                    setShowNewPicker(false);
                  }}
                >
                  @{u.username}
                </button>
              ))}
            </div>
          </div>
        )}

        <div style={{ overflowY: 'auto', flex: 1 }}>
          {chats.map((ch) => {
            const u = users.find((usr) => usr.id === ch.userId);
            if (!u) return null;
            const lastMsg = ch.messages[ch.messages.length - 1];
            return (
              <button
                key={ch.id}
                type="button"
                className={`chat-thread-item ${u.id === selectedId ? 'active' : ''}`}
                onClick={() => onSelectChatUser(u.id)}
              >
                <img
                  src={u.avatar}
                  alt={u.username}
                  style={{ width: 48, height: 48, borderRadius: '999px', objectFit: 'cover' }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 600, fontSize: 14 }}>
                    {u.fullName}
                    {u.verified && <VerifiedBadge size={13} />}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--text-secondary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {lastMsg ? `${lastMsg.sender === 'me' ? 'You: ' : ''}${lastMsg.text}` : 'Say hi on GlaConnect!'}
                  </div>
                </div>
                {ch.unread > 0 && (
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '999px',
                      background: 'var(--accent)',
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Active Chat */}
      <div className="chat-window">
        <div className="chat-list-header" style={{ padding: '12px 18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img
              src={peer.avatar}
              alt={peer.username}
              style={{ width: 38, height: 38, borderRadius: '999px', objectFit: 'cover' }}
            />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 14, fontWeight: 700 }}>
                {peer.fullName}
                {peer.verified && <VerifiedBadge size={13} />}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)', fontWeight: 400 }}>
                @{peer.username} • {peer.department}
              </div>
            </div>
          </div>
          <span className="campus-pill">@gla.ac.in</span>
        </div>

        <div className="chat-messages-scroll">
          {(!activeThread || activeThread.messages.length === 0) && (
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: 40, fontSize: 13 }}>
              <ArrowLeft size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              Start a verified campus conversation with <strong>@{peer.username}</strong>
            </div>
          )}
          {activeThread?.messages.map((m) => (
            <div key={m.id} className={`msg-bubble ${m.sender}`}>
              <div>{m.text}</div>
              <div style={{ fontSize: 10, opacity: 0.7, marginTop: 3, textAlign: 'right' }}>
                {m.time}
              </div>
            </div>
          ))}
        </div>

        <form className="chat-input-bar" onSubmit={handleSubmit}>
          <div className="chat-input-box">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setDraft((d) => `${d} 🔥`)}
              title="Insert reaction"
            >
              <Smile size={19} color="var(--text-secondary)" />
            </button>
            <input
              type="text"
              placeholder={`Message ${peer.fullName}...`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            {draft.trim() && (
              <button type="submit" className="text-btn-blue">
                <Send size={17} />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
