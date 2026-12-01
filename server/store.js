import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  INITIAL_USERS,
  INITIAL_STORIES,
  INITIAL_POSTS,
  INITIAL_REELS,
  GLA_EVENTS,
  GLA_CLUBS,
  GLA_NOTICES,
  GLA_CAMPUS_GUIDE,
  INITIAL_CHATS,
  INITIAL_NOTIFICATIONS,
} from '../src/data/campusData.js';
import { hashPassword } from './security.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'data', 'db.json');

function buildInitialDb() {
  const users = INITIAL_USERS.map((u) => {
    const { password, ...rest } = u;
    return {
      ...rest,
      passwordHash: hashPassword(password || 'gla123'),
      followingIds: u.id === 'u_aarav' ? ['u_spandan', 'u_datum', 'u_ananya'] : [],
      interestedEventIds: u.id === 'u_aarav' ? ['ev_1', 'ev_2'] : [],
      followedClubIds: u.id === 'u_aarav' ? ['cl_1', 'cl_4'] : [],
    };
  });

  const posts = INITIAL_POSTS.map((p) => ({
    id: p.id,
    userId: p.userId,
    location: p.location,
    image: p.image,
    filterStyle: p.filterStyle || '',
    caption: p.caption,
    baseLikes: Math.max(0, p.likes - (p.likedByMe ? 1 : 0)),
    likedUserIds: p.likedByMe ? ['u_aarav'] : [],
    savedUserIds: p.savedByMe ? ['u_aarav'] : [],
    createdAt: Date.now() - 3600000,
    timeAgo: p.timeAgo,
    comments: p.comments,
  }));

  const reels = INITIAL_REELS.map((r) => ({
    id: r.id,
    userId: r.userId,
    title: r.title,
    audio: r.audio,
    caption: r.caption,
    visual: r.visual,
    baseLikes: Math.max(0, r.likes - (r.likedByMe ? 1 : 0)),
    likedUserIds: r.likedByMe ? ['u_aarav'] : [],
    savedUserIds: r.savedByMe ? ['u_aarav'] : [],
    commentsCount: r.commentsCount,
  }));

  const stories = INITIAL_STORIES.map((s) => ({
    id: s.id,
    userId: s.userId,
    image: s.image,
    caption: s.caption,
    timeAgo: s.timeAgo,
    seenByUserIds: s.seen ? ['u_aarav'] : [],
  }));

  const messages = [];
  for (const ch of INITIAL_CHATS) {
    for (const m of ch.messages) {
      messages.push({
        id: m.id,
        fromUserId: m.sender === 'me' ? 'u_aarav' : ch.userId,
        toUserId: m.sender === 'me' ? ch.userId : 'u_aarav',
        text: m.text,
        time: m.time,
        createdAt: Date.now(),
      });
    }
  }

  return {
    users,
    posts,
    stories,
    reels,
    events: GLA_EVENTS,
    clubs: GLA_CLUBS,
    notices: GLA_NOTICES,
    campusGuide: GLA_CAMPUS_GUIDE,
    messages,
    notifications: INITIAL_NOTIFICATIONS,
  };
}

let writeLock = Promise.resolve();

export async function readDb() {
  try {
    const raw = await fs.readFile(DB_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    const initial = buildInitialDb();
    await writeDb(initial);
    return initial;
  }
}

export async function writeDb(db) {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
}

export function mutateDb(fn) {
  const next = writeLock.then(async () => {
    const db = await readDb();
    const result = await fn(db);
    await writeDb(db);
    return result;
  });
  writeLock = next.catch(() => {});
  return next;
}

export function sanitizeUser(user) {
  const { passwordHash: _passwordHash, ...safe } = user;
  return safe;
}
