import { useEffect, useState } from 'react';
import { apiRequest, getToken, setToken } from './utils/api';
import AuthScreen from './components/AuthScreen';
import Sidebar from './components/Sidebar';
import FeedView from './components/FeedView';
import ExploreView from './components/ExploreView';
import ReelsView from './components/ReelsView';
import MessagesView from './components/MessagesView';
import NotificationsView from './components/NotificationsView';
import CampusHubView from './components/CampusHubView';
import ProfileView from './components/ProfileView';
import StoryModal from './components/StoryModal';
import PostDetailModal from './components/PostDetailModal';
import CreateModal from './components/CreateModal';

export default function App() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem('glaconnect_theme') || 'dark'
  );
  const [bootstrapping, setBootstrapping] = useState(() => Boolean(getToken()));
  const [data, setData] = useState(null);

  // Navigation & Modal states
  const [activeView, setActiveView] = useState('home');
  const [hubInitialSection, setHubInitialSection] = useState('events');
  const [profileUserId, setProfileUserId] = useState(null);
  const [activeChatUserId, setActiveChatUserId] = useState('u_ananya');
  const [storyIndex, setStoryIndex] = useState(null);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [createModalKind, setCreateModalKind] = useState(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('glaconnect_theme', theme);
  }, [theme]);

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    apiRequest('/api/bootstrap')
      .then((bootstrap) => {
        setData(bootstrap);
      })
      .catch(() => {
        setToken(null);
        setData(null);
      })
      .finally(() => {
        setBootstrapping(false);
      });
  }, []);

  const handleAuthenticated = (token, bootstrap) => {
    setToken(token);
    setData(bootstrap);
    setActiveView('home');
  };

  const handleLogout = () => {
    setToken(null);
    setData(null);
  };

  const handleResetDemo = async () => {
    try {
      const fresh = await apiRequest('/api/bootstrap');
      setData(fresh);
      setActiveView('home');
    } catch {
      handleLogout();
    }
  };

  if (bootstrapping) {
    return (
      <div className="auth-page">
        <div style={{ textAlign: 'center' }}>
          <div className="wordmark" style={{ fontSize: 48 }}>
            GlaConnect
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
            Loading GLA campus feed...
          </p>
        </div>
      </div>
    );
  }

  if (!data?.currentUser) {
    return <AuthScreen onAuthenticated={handleAuthenticated} />;
  }

  const {
    currentUser,
    users,
    posts,
    stories,
    reels,
    events,
    clubs,
    notices,
    campusGuide,
    chats,
    notifications,
    followingIds,
    interestedEventIds,
    followedClubIds,
  } = data;

  const toggleFollow = async (targetId) => {
    if (targetId === currentUser.id) return;
    const prev = followingIds;
    const optimistic = prev.includes(targetId)
      ? prev.filter((id) => id !== targetId)
      : [...prev, targetId];
    setData((d) => ({ ...d, followingIds: optimistic }));

    try {
      const res = await apiRequest(`/api/users/${targetId}/follow`, {
        method: 'POST',
      });
      setData((d) => ({ ...d, followingIds: res.followingIds }));
    } catch {
      setData((d) => ({ ...d, followingIds: prev }));
    }
  };

  const togglePostLike = async (postId) => {
    setData((d) => ({
      ...d,
      posts: d.posts.map((p) => {
        if (p.id !== postId) return p;
        const liked = !p.likedByMe;
        return {
          ...p,
          likedByMe: liked,
          likes: liked ? p.likes + 1 : Math.max(0, p.likes - 1),
        };
      }),
    }));
    try {
      const res = await apiRequest(`/api/posts/${postId}/like`, { method: 'POST' });
      setData((d) => ({
        ...d,
        posts: d.posts.map((p) =>
          p.id === postId ? { ...p, likes: res.likes, likedByMe: res.likedByMe } : p
        ),
      }));
    } catch {
      // Keep UI responsive
    }
  };

  const togglePostSave = async (postId) => {
    setData((d) => ({
      ...d,
      posts: d.posts.map((p) =>
        p.id === postId ? { ...p, savedByMe: !p.savedByMe } : p
      ),
    }));
    try {
      const res = await apiRequest(`/api/posts/${postId}/save`, { method: 'POST' });
      setData((d) => ({
        ...d,
        posts: d.posts.map((p) =>
          p.id === postId ? { ...p, savedByMe: res.savedByMe } : p
        ),
      }));
    } catch {
      // Ignore error
    }
  };

  const addComment = async (postId, text) => {
    try {
      const comment = await apiRequest(`/api/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ text }),
      });
      setData((d) => ({
        ...d,
        posts: d.posts.map((p) =>
          p.id === postId ? { ...p, comments: [...p.comments, comment] } : p
        ),
      }));
    } catch {
      // Ignore error
    }
  };

  const toggleReelLike = async (reelId) => {
    setData((d) => ({
      ...d,
      reels: d.reels.map((r) => {
        if (r.id !== reelId) return r;
        const liked = !r.likedByMe;
        return {
          ...r,
          likedByMe: liked,
          likes: liked ? r.likes + 1 : Math.max(0, r.likes - 1),
        };
      }),
    }));
    try {
      const res = await apiRequest(`/api/reels/${reelId}/like`, { method: 'POST' });
      setData((d) => ({
        ...d,
        reels: d.reels.map((r) =>
          r.id === reelId ? { ...r, likes: res.likes, likedByMe: res.likedByMe } : r
        ),
      }));
    } catch {
      // Ignore
    }
  };

  const toggleReelSave = async (reelId) => {
    setData((d) => ({
      ...d,
      reels: d.reels.map((r) =>
        r.id === reelId ? { ...r, savedByMe: !r.savedByMe } : r
      ),
    }));
    try {
      const res = await apiRequest(`/api/reels/${reelId}/save`, { method: 'POST' });
      setData((d) => ({
        ...d,
        reels: d.reels.map((r) =>
          r.id === reelId ? { ...r, savedByMe: res.savedByMe } : r
        ),
      }));
    } catch {
      // Ignore
    }
  };

  const markStorySeen = (storyId) => {
    setData((d) => ({
      ...d,
      stories: d.stories.map((s) => (s.id === storyId ? { ...s, seen: true } : s)),
    }));
    apiRequest(`/api/stories/${storyId}/seen`, { method: 'POST' }).catch(() => {});
  };

  const handleCreatePost = async (payload) => {
    try {
      const created = await apiRequest('/api/posts', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setData((d) => ({ ...d, posts: [created, ...d.posts] }));
      setActiveView('home');
    } catch {
      // Ignore
    }
  };

  const handleCreateStory = async (payload) => {
    try {
      const created = await apiRequest('/api/stories', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setData((d) => ({ ...d, stories: [created, ...d.stories] }));
    } catch {
      // Ignore
    }
  };

  const sendMessage = async (peerId, text) => {
    try {
      const msg = await apiRequest(`/api/messages/${peerId}`, {
        method: 'POST',
        body: JSON.stringify({ text }),
      });
      setData((d) => {
        const exists = d.chats.some((c) => c.userId === peerId);
        const nextChats = exists
          ? d.chats.map((c) =>
              c.userId === peerId
                ? { ...c, unread: 0, messages: [...c.messages, msg] }
                : c
            )
          : [{ id: `ch_${peerId}`, userId: peerId, unread: 0, messages: [msg] }, ...d.chats];
        return { ...d, chats: nextChats };
      });
    } catch {
      // Ignore
    }
  };

  const selectChatUser = (peerId) => {
    setActiveChatUserId(peerId);
    setData((d) => {
      const exists = d.chats.some((c) => c.userId === peerId);
      const nextChats = exists
        ? d.chats.map((c) => (c.userId === peerId ? { ...c, unread: 0 } : c))
        : [{ id: `ch_${peerId}`, userId: peerId, unread: 0, messages: [] }, ...d.chats];
      return { ...d, chats: nextChats };
    });
  };

  const openProfile = (userId) => {
    setProfileUserId(userId);
    setActiveView('profile');
  };

  const updateCurrentUserProfile = async (updates) => {
    try {
      const updatedUser = await apiRequest('/api/users/me', {
        method: 'PATCH',
        body: JSON.stringify(updates),
      });
      setData((d) => ({
        ...d,
        currentUser: updatedUser,
        users: d.users.map((u) => (u.id === updatedUser.id ? updatedUser : u)),
      }));
    } catch {
      // Ignore
    }
  };

  const navigateHub = (section = 'events') => {
    setHubInitialSection(section);
    setActiveView('hub');
  };

  const toggleEventInterest = async (eventId) => {
    try {
      const res = await apiRequest(`/api/events/${eventId}/interest`, {
        method: 'POST',
      });
      setData((d) => ({ ...d, interestedEventIds: res.interestedEventIds }));
    } catch {
      // Ignore
    }
  };

  const toggleClubFollow = async (clubId) => {
    try {
      const res = await apiRequest(`/api/clubs/${clubId}/follow`, {
        method: 'POST',
      });
      setData((d) => ({ ...d, followedClubIds: res.followedClubIds }));
    } catch {
      // Ignore
    }
  };

  const unreadMessages = chats.reduce((acc, c) => acc + (c.unread || 0), 0);
  const unreadNotifications = notifications.filter((n) => n.unread).length;

  const viewedProfileUser =
    users.find((u) => u.id === (profileUserId || currentUser.id)) || currentUser;
  const selectedPost = posts.find((p) => p.id === selectedPostId) || null;

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        currentUser={currentUser}
        unreadMessages={unreadMessages}
        unreadNotifications={unreadNotifications}
        theme={theme}
        onSelectView={(view) => {
          if (view === 'hub') setHubInitialSection('events');
          setActiveView(view);
        }}
        onOpenCreate={(kind) => setCreateModalKind(kind)}
        onOpenMyProfile={() => openProfile(currentUser.id)}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onLogout={handleLogout}
        onResetDemo={handleResetDemo}
      />

      <main className="main-area">
        {activeView === 'home' && (
          <FeedView
            currentUser={currentUser}
            users={users}
            stories={stories}
            posts={posts}
            events={events}
            followingIds={followingIds}
            onToggleFollow={toggleFollow}
            onToggleLike={togglePostLike}
            onToggleSave={togglePostSave}
            onAddComment={addComment}
            onOpenStory={(idx) => setStoryIndex(idx)}
            onOpenCreate={(kind) => setCreateModalKind(kind)}
            onOpenPostModal={(id) => setSelectedPostId(id)}
            onOpenProfile={openProfile}
            onNavigateHub={navigateHub}
          />
        )}

        {activeView === 'explore' && (
          <ExploreView
            posts={posts}
            users={users}
            followingIds={followingIds}
            onToggleFollow={toggleFollow}
            onOpenPostModal={(id) => setSelectedPostId(id)}
            onOpenProfile={openProfile}
          />
        )}

        {activeView === 'reels' && (
          <ReelsView
            reels={reels}
            users={users}
            followingIds={followingIds}
            onToggleFollow={toggleFollow}
            onToggleReelLike={toggleReelLike}
            onToggleReelSave={toggleReelSave}
            onOpenProfile={openProfile}
          />
        )}

        {activeView === 'hub' && (
          <CampusHubView
            key={hubInitialSection}
            initialSection={hubInitialSection}
            events={events}
            clubs={clubs}
            notices={notices}
            campusGuide={campusGuide}
            interestedEventIds={interestedEventIds}
            followedClubIds={followedClubIds}
            onToggleEventInterest={toggleEventInterest}
            onToggleClubFollow={toggleClubFollow}
          />
        )}

        {activeView === 'messages' && (
          <MessagesView
            currentUser={currentUser}
            users={users}
            chats={chats}
            activeChatUserId={activeChatUserId}
            onSelectChatUser={selectChatUser}
            onSendMessage={sendMessage}
          />
        )}

        {activeView === 'notifications' && (
          <NotificationsView
            notifications={notifications}
            users={users}
            onMarkAllRead={() =>
              setData((d) => ({
                ...d,
                notifications: d.notifications.map((n) => ({ ...n, unread: false })),
              }))
            }
            onOpenProfile={openProfile}
            onNavigateHub={navigateHub}
          />
        )}

        {activeView === 'profile' && (
          <ProfileView
            profileUser={viewedProfileUser}
            currentUser={currentUser}
            posts={posts}
            followingIds={followingIds}
            onToggleFollow={toggleFollow}
            onOpenPostModal={(id) => setSelectedPostId(id)}
            onUpdateProfile={updateCurrentUserProfile}
            onStartMessage={(peerId) => {
              selectChatUser(peerId);
              setActiveView('messages');
            }}
          />
        )}
      </main>

      {storyIndex !== null && (
        <StoryModal
          key={storyIndex}
          stories={stories}
          activeIndex={storyIndex}
          users={users}
          onClose={() => setStoryIndex(null)}
          onSelectIndex={(idx) => setStoryIndex(idx)}
          onMarkSeen={markStorySeen}
          onReplyToStory={(peerId, text) => sendMessage(peerId, text)}
        />
      )}

      {selectedPost && (
        <PostDetailModal
          post={selectedPost}
          users={users}
          onClose={() => setSelectedPostId(null)}
          onToggleLike={togglePostLike}
          onToggleSave={togglePostSave}
          onAddComment={addComment}
          onOpenProfile={openProfile}
        />
      )}

      {createModalKind && (
        <CreateModal
          initialKind={createModalKind}
          currentUser={currentUser}
          onClose={() => setCreateModalKind(null)}
          onCreatePost={handleCreatePost}
          onCreateStory={handleCreateStory}
        />
      )}
    </div>
  );
}
