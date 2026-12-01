import { useState } from 'react';
import {
  CalendarDays,
  Users,
  Megaphone,
  Compass,
  MapPin,
  Clock,
  CheckCircle2,
  Mail,
  Search,
  Sparkles,
} from 'lucide-react';
import VerifiedBadge from './VerifiedBadge';

export default function CampusHubView({
  initialSection = 'events',
  events,
  clubs,
  notices,
  campusGuide,
  interestedEventIds,
  followedClubIds,
  onToggleEventInterest,
  onToggleClubFollow,
}) {
  const [section, setSection] = useState(initialSection); // 'events' | 'clubs' | 'notices' | 'guide'
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const q = searchQuery.trim().toLowerCase();

  const eventCategories = ['All', 'Cultural', 'Technical', 'Career & T&P', 'Entrepreneurship', 'Sports'];
  const clubCategories = ['All', 'Technical', 'Cultural', 'Literary', 'Media'];

  const filteredEvents = events.filter((ev) => {
    const matchCat = categoryFilter === 'All' || ev.category === categoryFilter;
    const matchQ =
      !q ||
      ev.title.toLowerCase().includes(q) ||
      ev.venue.toLowerCase().includes(q) ||
      ev.organizer.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const filteredClubs = clubs.filter((cl) => {
    const matchCat = categoryFilter === 'All' || cl.category === categoryFilter;
    const matchQ =
      !q ||
      cl.name.toLowerCase().includes(q) ||
      cl.handle.toLowerCase().includes(q) ||
      cl.description.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const filteredNotices = notices.filter(
    (n) =>
      !q ||
      n.title.toLowerCase().includes(q) ||
      n.department.toLowerCase().includes(q) ||
      n.summary.toLowerCase().includes(q)
  );

  const switchSection = (next) => {
    setSection(next);
    setCategoryFilter('All');
    setSearchQuery('');
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1 style={{ margin: 0, fontSize: 24 }}>GLA Campus Hub</h1>
            <span className="campus-pill">@gla.ac.in Info Center</span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--text-secondary)' }}>
            Official campus events, student clubs, academic notices, and essential GLA University directory.
          </p>
        </div>
      </div>

      {/* Main Hub Section Switcher */}
      <div className="hub-tabs">
        <button
          type="button"
          className={`hub-tab ${section === 'events' ? 'active' : ''}`}
          onClick={() => switchSection('events')}
        >
          <CalendarDays size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          Events & Fests ({events.length})
        </button>
        <button
          type="button"
          className={`hub-tab ${section === 'clubs' ? 'active' : ''}`}
          onClick={() => switchSection('clubs')}
        >
          <Users size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          GLA Clubs ({clubs.length})
        </button>
        <button
          type="button"
          className={`hub-tab ${section === 'notices' ? 'active' : ''}`}
          onClick={() => switchSection('notices')}
        >
          <Megaphone size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          Notices & T&P ({notices.length})
        </button>
        <button
          type="button"
          className={`hub-tab ${section === 'guide' ? 'active' : ''}`}
          onClick={() => switchSection('guide')}
        >
          <Compass size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
          Campus Guide & Timings
        </button>
      </div>

      {/* Search & Category Filter */}
      {section !== 'guide' && (
        <div style={{ display: 'grid', gap: 12, marginBottom: 20 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: 'var(--bg-input)',
              border: '1px solid var(--border-strong)',
              borderRadius: 10,
              padding: '9px 14px',
            }}
          >
            <Search size={16} color="var(--text-secondary)" />
            <input
              type="text"
              placeholder={`Search ${section}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                fontSize: 14,
              }}
            />
          </div>

          {(section === 'events' || section === 'clubs') && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {(section === 'events' ? eventCategories : clubCategories).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`hub-tab ${categoryFilter === cat ? 'active' : ''}`}
                  style={{ padding: '5px 12px', fontSize: 12 }}
                  onClick={() => setCategoryFilter(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* EVENTS SECTION */}
      {section === 'events' && (
        <div className="cards-grid-2">
          {filteredEvents.map((ev) => {
            const interested = interestedEventIds.includes(ev.id);
            return (
              <div key={ev.id} className="campus-card">
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 8,
                    }}
                  >
                    <span className="tag-pill">{ev.category}</span>
                    <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {ev.interested + (interested ? 1 : 0)} interested
                    </span>
                  </div>

                  <h3 style={{ margin: '0 0 8px', fontSize: 17 }}>{ev.title}</h3>

                  <div
                    style={{
                      display: 'grid',
                      gap: 5,
                      fontSize: 12,
                      color: 'var(--text-secondary)',
                      marginBottom: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <CalendarDays size={14} color="#0095f6" />
                      <span>
                        {ev.date} • {ev.time}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <MapPin size={14} color="#ec4899" />
                      <span>{ev.venue}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Sparkles size={14} color="#22c55e" />
                      <span>Organized by {ev.organizer}</span>
                    </div>
                  </div>

                  <p style={{ margin: '0 0 10px', fontSize: 13, lineHeight: 1.5 }}>
                    {ev.description}
                  </p>

                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {ev.highlights.map((h) => (
                      <span
                        key={h}
                        style={{
                          fontSize: 11,
                          padding: '3px 8px',
                          borderRadius: 6,
                          background: 'var(--bg)',
                          border: '1px solid var(--border)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  className={interested ? 'btn-secondary' : 'btn-primary'}
                  onClick={() => onToggleEventInterest(ev.id)}
                >
                  <CheckCircle2 size={15} />
                  {interested ? 'Marked Interested' : 'Mark Interested / Save Info'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* CLUBS SECTION */}
      {section === 'clubs' && (
        <div className="cards-grid-2">
          {filteredClubs.map((club) => {
            const isFollowing = followedClubIds.includes(club.id);
            return (
              <div key={club.id} className="campus-card">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                    <img
                      src={club.avatar}
                      alt={club.name}
                      style={{ width: 52, height: 52, borderRadius: '999px', objectFit: 'cover' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontWeight: 700, fontSize: 15 }}>
                        {club.name}
                        <VerifiedBadge size={14} />
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                        {club.handle} • {club.category} • {club.members + (isFollowing ? 1 : 0)} members
                      </div>
                    </div>
                  </div>

                  <p style={{ margin: '0 0 10px', fontSize: 13, lineHeight: 1.5 }}>
                    {club.description}
                  </p>

                  <div
                    style={{
                      display: 'grid',
                      gap: 4,
                      fontSize: 12,
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Clock size={13} color="#0095f6" />
                      <span>{club.schedule}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Mail size={13} color="#22c55e" />
                      <span>{club.coordinatorEmail}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className={isFollowing ? 'btn-secondary' : 'btn-primary'}
                  onClick={() => onToggleClubFollow(club.id)}
                >
                  {isFollowing ? 'Following Club' : 'Follow Club Updates'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* NOTICES SECTION */}
      {section === 'notices' && (
        <div style={{ display: 'grid', gap: 12 }}>
          {filteredNotices.map((notice) => (
            <div key={notice.id} className="campus-card">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                <span className="tag-pill">{notice.priority}</span>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {notice.date}
                </span>
              </div>
              <h3 style={{ margin: '4px 0', fontSize: 16 }}>{notice.title}</h3>
              <div style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600 }}>
                Issued by: {notice.department}
              </div>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.55, color: 'var(--text-primary)' }}>
                {notice.summary}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* CAMPUS GUIDE SECTION */}
      {section === 'guide' && (
        <div className="cards-grid-2">
          {campusGuide.map((block) => (
            <div key={block.id} className="campus-card">
              <h3 style={{ margin: '0 0 8px', fontSize: 16 }}>{block.title}</h3>
              <ul
                style={{
                  margin: 0,
                  paddingLeft: 18,
                  display: 'grid',
                  gap: 8,
                  fontSize: 13,
                  lineHeight: 1.5,
                  color: 'var(--text-secondary)',
                }}
              >
                {block.items.map((item) => (
                  <li key={item} style={{ color: 'var(--text-primary)' }}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
