import { useState } from 'react';
import {
  Home,
  Search,
  Compass,
  Clapperboard,
  MessageCircle,
  Heart,
  PlusSquare,
  GraduationCap,
  Menu,
  Sun,
  Moon,
  LogOut,
  RotateCcw,
} from 'lucide-react';

export default function Sidebar({
  activeView,
  currentUser,
  unreadMessages,
  unreadNotifications,
  theme,
  onSelectView,
  onOpenCreate,
  onOpenMyProfile,
  onToggleTheme,
  onLogout,
  onResetDemo,
}) {
  const [moreOpen, setMoreOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'explore', label: 'Search & Explore', icon: Search },
    { id: 'reels', label: 'Reels', icon: Clapperboard },
    { id: 'hub', label: 'GLA Campus Hub', icon: GraduationCap },
    { id: 'messages', label: 'Messages', icon: MessageCircle, badge: unreadMessages },
    { id: 'notifications', label: 'Notifications', icon: Heart, badge: unreadNotifications },
  ];

  return (
    <>
      {/* Desktop / Tablet Sidebar */}
      <aside className="sidebar">
        <div>
          <button
            type="button"
            className="sidebar-logo"
            onClick={() => onSelectView('home')}
          >
            <Compass size={26} color="#0095f6" className="mobile-hide-icon" style={{ display: 'none' }} />
            <span className="wordmark sidebar-logo-text">GlaConnect</span>
            <span className="campus-pill">GLA</span>
          </button>

          <nav className="sidebar-nav">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => onSelectView(item.id)}
                >
                  <Icon size={24} strokeWidth={isActive ? 2.5 : 1.9} />
                  <span className="nav-label">{item.label}</span>
                  {item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
                </button>
              );
            })}

            <button
              type="button"
              className="nav-item"
              onClick={() => onOpenCreate('post')}
            >
              <PlusSquare size={24} strokeWidth={1.9} />
              <span className="nav-label">Create</span>
            </button>

            <button
              type="button"
              className={`nav-item ${activeView === 'profile' ? 'active' : ''}`}
              onClick={onOpenMyProfile}
            >
              <img
                src={currentUser.avatar}
                alt={currentUser.username}
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: '999px',
                  objectFit: 'cover',
                  border: activeView === 'profile' ? '2px solid var(--text-primary)' : 'none',
                }}
              />
              <span className="nav-label">Profile</span>
            </button>
          </nav>
        </div>

        <div className="sidebar-footer">
          {moreOpen && (
            <div className="more-popover">
              <button
                type="button"
                className="more-popover-item"
                onClick={() => {
                  onToggleTheme();
                  setMoreOpen(false);
                }}
              >
                <span>Switch appearance</span>
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <button
                type="button"
                className="more-popover-item"
                onClick={() => {
                  onResetDemo();
                  setMoreOpen(false);
                }}
              >
                <span>Reset demo data</span>
                <RotateCcw size={16} />
              </button>
              <button
                type="button"
                className="more-popover-item"
                style={{ color: '#ff6b78' }}
                onClick={onLogout}
              >
                <span>Log out</span>
                <LogOut size={16} />
              </button>
            </div>
          )}

          <button
            type="button"
            className="nav-item"
            onClick={() => setMoreOpen((v) => !v)}
          >
            <Menu size={24} />
            <span className="nav-label">More</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="mobile-topbar">
        <button
          type="button"
          style={{ display: 'flex', alignItems: 'center', gap: 8 }}
          onClick={() => onSelectView('home')}
        >
          <span className="wordmark" style={{ fontSize: 28 }}>
            GlaConnect
          </span>
          <span className="campus-pill">@gla.ac.in</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button type="button" onClick={onToggleTheme} aria-label="Toggle theme">
            {theme === 'dark' ? <Sun size={21} /> : <Moon size={21} />}
          </button>
          <button
            type="button"
            onClick={() => onSelectView('notifications')}
            style={{ position: 'relative' }}
            aria-label="Notifications"
          >
            <Heart size={22} />
            {unreadNotifications > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: -2,
                  right: -2,
                  width: 8,
                  height: 8,
                  borderRadius: '999px',
                  background: 'var(--danger)',
                }}
              />
            )}
          </button>
          <button
            type="button"
            onClick={() => onSelectView('messages')}
            style={{ position: 'relative' }}
            aria-label="Messages"
          >
            <MessageCircle size={22} />
            {unreadMessages > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: -2,
                  right: -2,
                  width: 8,
                  height: 8,
                  borderRadius: '999px',
                  background: 'var(--danger)',
                }}
              />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Bottom Nav */}
      <nav className="mobile-bottombar">
        <button type="button" onClick={() => onSelectView('home')} aria-label="Home">
          <Home size={24} strokeWidth={activeView === 'home' ? 2.5 : 1.9} />
        </button>
        <button type="button" onClick={() => onSelectView('explore')} aria-label="Explore">
          <Search size={24} strokeWidth={activeView === 'explore' ? 2.5 : 1.9} />
        </button>
        <button type="button" onClick={() => onOpenCreate('post')} aria-label="Create">
          <PlusSquare size={24} />
        </button>
        <button type="button" onClick={() => onSelectView('reels')} aria-label="Reels">
          <Clapperboard size={24} strokeWidth={activeView === 'reels' ? 2.5 : 1.9} />
        </button>
        <button type="button" onClick={() => onSelectView('hub')} aria-label="Campus Hub">
          <GraduationCap size={24} strokeWidth={activeView === 'hub' ? 2.5 : 1.9} />
        </button>
        <button type="button" onClick={onOpenMyProfile} aria-label="Profile">
          <img
            src={currentUser.avatar}
            alt={currentUser.username}
            style={{ width: 26, height: 26, borderRadius: '999px', objectFit: 'cover' }}
          />
        </button>
      </nav>
    </>
  );
}
