import 'dotenv/config';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import {
  GLA_EMAIL_REGEX,
  GLA_DEPARTMENTS,
  GLA_YEARS,
} from '../src/data/campusData.js';
import { createAvatarSvg } from '../src/utils/artwork.js';
import {
  hashPassword,
  verifyPassword,
  hashOtp,
  signToken,
  verifyToken,
} from './security.js';
import { isSmtpConfigured, sendCampusOtpEmail } from './mailer.js';
import { readDb, mutateDb, sanitizeUser } from './store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 4000);

// Load server/.env explicitly when started from project root
import dotenv from 'dotenv';
dotenv.config({ path: path.join(__dirname, '.env') });

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// In-memory OTP store: email -> { otpHash, expiresAt, lastSentAt, attempts, pendingProfile }
const pendingOtps = new Map();
const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_COOLDOWN_MS = 30 * 1000;
const MAX_OTP_ATTEMPTS = 5;

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const userId = verifyToken(token);
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized. Please log in again.' });
  }
  req.userId = userId;
  next();
}

function formatBootstrapForUser(db, userId) {
  const me = db.users.find((u) => u.id === userId);
  if (!me) return null;

  const posts = db.posts.map((p) => ({
    id: p.id,
    userId: p.userId,
    location: p.location,
    image: p.image,
    filterStyle: p.filterStyle,
    caption: p.caption,
    likes: p.baseLikes + p.likedUserIds.length,
    likedByMe: p.likedUserIds.includes(userId),
    savedByMe: p.savedUserIds.includes(userId),
    timeAgo: p.timeAgo,
    comments: p.comments,
  }));

  const stories = db.stories.map((s) => ({
    id: s.id,
    userId: s.userId,
    image: s.image,
    caption: s.caption,
    timeAgo: s.timeAgo,
    seen: s.seenByUserIds.includes(userId),
  }));

  const reels = db.reels.map((r) => ({
    id: r.id,
    userId: r.userId,
    title: r.title,
    audio: r.audio,
    caption: r.caption,
    visual: r.visual,
    likes: r.baseLikes + r.likedUserIds.length,
    likedByMe: r.likedUserIds.includes(userId),
    savedByMe: r.savedUserIds.includes(userId),
    commentsCount: r.commentsCount,
  }));

  // Build per-peer chat threads for current user
  const threadMap = new Map();
  for (const m of db.messages) {
    if (m.fromUserId !== userId && m.toUserId !== userId) continue;
    const peerId = m.fromUserId === userId ? m.toUserId : m.fromUserId;
    if (!threadMap.has(peerId)) {
      threadMap.set(peerId, { id: `ch_${peerId}`, userId: peerId, unread: 0, messages: [] });
    }
    threadMap.get(peerId).messages.push({
      id: m.id,
      sender: m.fromUserId === userId ? 'me' : 'them',
      text: m.text,
      time: m.time,
    });
  }

  return {
    currentUser: sanitizeUser(me),
    users: db.users.map(sanitizeUser),
    posts,
    stories,
    reels,
    events: db.events,
    clubs: db.clubs,
    notices: db.notices,
    campusGuide: db.campusGuide,
    chats: Array.from(threadMap.values()),
    notifications: db.notifications,
    followingIds: me.followingIds || [],
    interestedEventIds: me.interestedEventIds || [],
    followedClubIds: me.followedClubIds || [],
  };
}

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    smtpConfigured: isSmtpConfigured(),
    allowDevFallback: String(process.env.ALLOW_DEV_OTP_FALLBACK || 'false') === 'true',
  });
});

app.post('/api/auth/request-otp', async (req, res) => {
  try {
    const {
      fullName = '',
      email = '',
      username = '',
      department = GLA_DEPARTMENTS[0],
      year = GLA_YEARS[0],
      password = '',
    } = req.body || {};

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanName = String(fullName).trim();
    const cleanUsername = (
      String(username).trim() ||
      cleanEmail.split('@')[0].replace(/[^a-z0-9._]/gi, '')
    ).toLowerCase();

    if (cleanName.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    if (!GLA_EMAIL_REGEX.test(cleanEmail) || cleanEmail.split('@')[0].length < 3) {
      return res.status(400).json({
        error: 'Access Restricted: Only active GLA University emails ending with @gla.ac.in can register.',
      });
    }
    if (String(password).length < 5) {
      return res.status(400).json({ error: 'Password must be at least 5 characters.' });
    }

    const db = await readDb();
    if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return res.status(409).json({
        error: 'An account with this @gla.ac.in email already exists. Please log in.',
      });
    }
    if (db.users.some((u) => u.username.toLowerCase() === cleanUsername)) {
      return res.status(409).json({ error: 'That username is already taken on GlaConnect.' });
    }

    const existingOtp = pendingOtps.get(cleanEmail);
    if (existingOtp && Date.now() - existingOtp.lastSentAt < OTP_COOLDOWN_MS) {
      const waitSec = Math.ceil(
        (OTP_COOLDOWN_MS - (Date.now() - existingOtp.lastSentAt)) / 1000
      );
      return res.status(429).json({
        error: `Please wait ${waitSec}s before requesting another OTP.`,
      });
    }

    const smtpReady = isSmtpConfigured();
    const devFallback = String(process.env.ALLOW_DEV_OTP_FALLBACK || 'false') === 'true';

    if (!smtpReady && !devFallback) {
      return res.status(503).json({
        code: 'SMTP_NOT_CONFIGURED',
        error:
          'Real Email SMTP is not configured yet. Add SMTP_USER and SMTP_PASS in server/.env to send real OTP emails to @gla.ac.in.',
      });
    }

    const otp = String(crypto.randomInt(100000, 1000000));
    const initials = cleanName
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2);

    pendingOtps.set(cleanEmail, {
      otpHash: hashOtp(cleanEmail, otp),
      expiresAt: Date.now() + OTP_TTL_MS,
      lastSentAt: Date.now(),
      attempts: 0,
      pendingProfile: {
        username: cleanUsername,
        fullName: cleanName,
        email: cleanEmail,
        passwordHash: hashPassword(password),
        avatar: createAvatarSvg(initials, '#0095f6', '#7c3aed'),
        department,
        year,
        bio: `${department} • ${year} | Verified @gla.ac.in Campus Member 🎓`,
      },
    });

    if (smtpReady) {
      await sendCampusOtpEmail({
        toEmail: cleanEmail,
        fullName: cleanName,
        otp,
      });
      return res.json({
        ok: true,
        deliveryMode: 'smtp',
        message: `A 6-digit verification code has been emailed to ${cleanEmail}.`,
      });
    }

    // Explicit dev fallback only if ALLOW_DEV_OTP_FALLBACK=true in server/.env
    console.log(`[GlaConnect DEV OTP] ${cleanEmail} -> ${otp}`);
    return res.json({
      ok: true,
      deliveryMode: 'console',
      message: `OTP generated in server terminal for ${cleanEmail} (ALLOW_DEV_OTP_FALLBACK=true).`,
    });
  } catch (err) {
    console.error('request-otp error:', err);
    return res.status(500).json({
      error: `Failed to send verification email: ${err.message}`,
    });
  }
});

app.post('/api/auth/verify-otp', async (req, res) => {
  try {
    const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
    const enteredOtp = String(req.body?.otp || '').trim();

    const record = pendingOtps.get(cleanEmail);
    if (!record) {
      return res.status(400).json({
        error: 'No active OTP request found for this email. Request a new code.',
      });
    }

    if (Date.now() > record.expiresAt) {
      pendingOtps.delete(cleanEmail);
      return res.status(400).json({
        error: 'Your OTP has expired (5 min limit). Please request a new code.',
      });
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      pendingOtps.delete(cleanEmail);
      return res.status(429).json({
        error: 'Too many invalid attempts. Please request a fresh OTP.',
      });
    }

    const expectedBuf = Buffer.from(record.otpHash, 'hex');
    const actualBuf = Buffer.from(hashOtp(cleanEmail, enteredOtp), 'hex');
    if (
      expectedBuf.length !== actualBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, actualBuf)
    ) {
      record.attempts += 1;
      return res.status(400).json({
        error: `Invalid 6-digit OTP. ${MAX_OTP_ATTEMPTS - record.attempts} attempts remaining.`,
      });
    }

    pendingOtps.delete(cleanEmail);

    const newUser = await mutateDb((db) => {
      if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        throw new Error('EMAIL_EXISTS');
      }
      const created = {
        id: `u_${Date.now()}`,
        ...record.pendingProfile,
        verified: true,
        isClub: false,
        followers: 0,
        following: 0,
        highlights: ['Campus'],
        followingIds: ['u_spandan', 'u_datum'],
        interestedEventIds: [],
        followedClubIds: [],
      };
      db.users.unshift(created);
      return created;
    });

    const token = signToken(newUser.id);
    const db = await readDb();
    return res.json({
      token,
      bootstrap: formatBootstrapForUser(db, newUser.id),
    });
  } catch (err) {
    if (err.message === 'EMAIL_EXISTS') {
      return res.status(409).json({ error: 'Account already exists. Please log in.' });
    }
    console.error('verify-otp error:', err);
    return res.status(500).json({ error: 'Verification failed. Please try again.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const clean = String(req.body?.identifier || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  const db = await readDb();

  const user = db.users.find(
    (u) => u.email.toLowerCase() === clean || u.username.toLowerCase() === clean
  );

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({
      error: 'Invalid @gla.ac.in email/username or password.',
    });
  }

  if (!GLA_EMAIL_REGEX.test(user.email)) {
    return res.status(403).json({
      error: 'Only active @gla.ac.in university accounts are allowed.',
    });
  }

  const token = signToken(user.id);
  return res.json({
    token,
    bootstrap: formatBootstrapForUser(db, user.id),
  });
});

app.get('/api/bootstrap', requireAuth, async (req, res) => {
  const db = await readDb();
  const payload = formatBootstrapForUser(db, req.userId);
  if (!payload) {
    return res.status(404).json({ error: 'User account no longer exists.' });
  }
  return res.json(payload);
});

app.post('/api/posts', requireAuth, async (req, res) => {
  const { image, caption, location, filterStyle = '' } = req.body || {};
  if (!image) {
    return res.status(400).json({ error: 'Image is required.' });
  }
  const created = await mutateDb((db) => {
    const post = {
      id: `p_${Date.now()}`,
      userId: req.userId,
      location: location || 'GLA Campus',
      image,
      filterStyle,
      caption: caption || '',
      baseLikes: 0,
      likedUserIds: [],
      savedUserIds: [],
      createdAt: Date.now(),
      timeAgo: 'JUST NOW',
      comments: [],
    };
    db.posts.unshift(post);
    return post;
  });
  return res.status(201).json({
    ...created,
    likes: 0,
    likedByMe: false,
    savedByMe: false,
  });
});

app.post('/api/posts/:id/like', requireAuth, async (req, res) => {
  const result = await mutateDb((db) => {
    const post = db.posts.find((p) => p.id === req.params.id);
    if (!post) return null;
    const idx = post.likedUserIds.indexOf(req.userId);
    if (idx >= 0) post.likedUserIds.splice(idx, 1);
    else post.likedUserIds.push(req.userId);
    return {
      likes: post.baseLikes + post.likedUserIds.length,
      likedByMe: post.likedUserIds.includes(req.userId),
    };
  });
  if (!result) return res.status(404).json({ error: 'Post not found.' });
  return res.json(result);
});

app.post('/api/posts/:id/save', requireAuth, async (req, res) => {
  const result = await mutateDb((db) => {
    const post = db.posts.find((p) => p.id === req.params.id);
    if (!post) return null;
    const idx = post.savedUserIds.indexOf(req.userId);
    if (idx >= 0) post.savedUserIds.splice(idx, 1);
    else post.savedUserIds.push(req.userId);
    return { savedByMe: post.savedUserIds.includes(req.userId) };
  });
  if (!result) return res.status(404).json({ error: 'Post not found.' });
  return res.json(result);
});

app.post('/api/posts/:id/comments', requireAuth, async (req, res) => {
  const text = String(req.body?.text || '').trim();
  if (!text) return res.status(400).json({ error: 'Comment cannot be empty.' });

  const comment = await mutateDb((db) => {
    const post = db.posts.find((p) => p.id === req.params.id);
    const user = db.users.find((u) => u.id === req.userId);
    if (!post || !user) return null;
    const entry = {
      id: `c_${Date.now()}`,
      username: user.username,
      text,
      timeAgo: 'Just now',
    };
    post.comments.push(entry);
    return entry;
  });
  if (!comment) return res.status(404).json({ error: 'Post not found.' });
  return res.status(201).json(comment);
});

app.post('/api/stories', requireAuth, async (req, res) => {
  const { image, caption = '' } = req.body || {};
  if (!image) return res.status(400).json({ error: 'Story image is required.' });
  const created = await mutateDb((db) => {
    const story = {
      id: `s_${Date.now()}`,
      userId: req.userId,
      image,
      caption,
      timeAgo: 'Just now',
      seenByUserIds: [],
    };
    db.stories.unshift(story);
    return story;
  });
  return res.status(201).json({ ...created, seen: false });
});

app.post('/api/stories/:id/seen', requireAuth, async (req, res) => {
  await mutateDb((db) => {
    const story = db.stories.find((s) => s.id === req.params.id);
    if (story && !story.seenByUserIds.includes(req.userId)) {
      story.seenByUserIds.push(req.userId);
    }
  });
  return res.json({ ok: true });
});

app.post('/api/reels/:id/like', requireAuth, async (req, res) => {
  const result = await mutateDb((db) => {
    const reel = db.reels.find((r) => r.id === req.params.id);
    if (!reel) return null;
    const idx = reel.likedUserIds.indexOf(req.userId);
    if (idx >= 0) reel.likedUserIds.splice(idx, 1);
    else reel.likedUserIds.push(req.userId);
    return {
      likes: reel.baseLikes + reel.likedUserIds.length,
      likedByMe: reel.likedUserIds.includes(req.userId),
    };
  });
  if (!result) return res.status(404).json({ error: 'Reel not found.' });
  return res.json(result);
});

app.post('/api/reels/:id/save', requireAuth, async (req, res) => {
  const result = await mutateDb((db) => {
    const reel = db.reels.find((r) => r.id === req.params.id);
    if (!reel) return null;
    const idx = reel.savedUserIds.indexOf(req.userId);
    if (idx >= 0) reel.savedUserIds.splice(idx, 1);
    else reel.savedUserIds.push(req.userId);
    return { savedByMe: reel.savedUserIds.includes(req.userId) };
  });
  if (!result) return res.status(404).json({ error: 'Reel not found.' });
  return res.json(result);
});

app.post('/api/users/:id/follow', requireAuth, async (req, res) => {
  if (req.params.id === req.userId) {
    return res.status(400).json({ error: 'Cannot follow yourself.' });
  }
  const followingIds = await mutateDb((db) => {
    const me = db.users.find((u) => u.id === req.userId);
    if (!me) return [];
    me.followingIds = me.followingIds || [];
    const idx = me.followingIds.indexOf(req.params.id);
    if (idx >= 0) me.followingIds.splice(idx, 1);
    else me.followingIds.push(req.params.id);
    return me.followingIds;
  });
  return res.json({ followingIds });
});

app.patch('/api/users/me', requireAuth, async (req, res) => {
  const { fullName, bio, department, year } = req.body || {};
  const updated = await mutateDb((db) => {
    const me = db.users.find((u) => u.id === req.userId);
    if (!me) return null;
    if (fullName) me.fullName = String(fullName).trim();
    if (typeof bio === 'string') me.bio = bio.trim();
    if (department) me.department = department;
    if (year) me.year = year;
    return sanitizeUser(me);
  });
  if (!updated) return res.status(404).json({ error: 'User not found.' });
  return res.json(updated);
});

app.post('/api/messages/:peerId', requireAuth, async (req, res) => {
  const text = String(req.body?.text || '').trim();
  if (!text) return res.status(400).json({ error: 'Message text is required.' });
  const now = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  const msg = await mutateDb((db) => {
    const entry = {
      id: `m_${Date.now()}`,
      fromUserId: req.userId,
      toUserId: req.params.peerId,
      text,
      time: now,
      createdAt: Date.now(),
    };
    db.messages.push(entry);
    return entry;
  });
  return res.status(201).json({
    id: msg.id,
    sender: 'me',
    text: msg.text,
    time: msg.time,
  });
});

app.post('/api/events/:id/interest', requireAuth, async (req, res) => {
  const interestedEventIds = await mutateDb((db) => {
    const me = db.users.find((u) => u.id === req.userId);
    if (!me) return [];
    me.interestedEventIds = me.interestedEventIds || [];
    const idx = me.interestedEventIds.indexOf(req.params.id);
    if (idx >= 0) me.interestedEventIds.splice(idx, 1);
    else me.interestedEventIds.push(req.params.id);
    return me.interestedEventIds;
  });
  return res.json({ interestedEventIds });
});

app.post('/api/clubs/:id/follow', requireAuth, async (req, res) => {
  const followedClubIds = await mutateDb((db) => {
    const me = db.users.find((u) => u.id === req.userId);
    if (!me) return [];
    me.followedClubIds = me.followedClubIds || [];
    const idx = me.followedClubIds.indexOf(req.params.id);
    if (idx >= 0) me.followedClubIds.splice(idx, 1);
    else me.followedClubIds.push(req.params.id);
    return me.followedClubIds;
  });
  return res.json({ followedClubIds });
});

// Serve built production frontend when running `npm start`
const distDir = path.join(__dirname, '..', 'dist');
app.use(express.static(distDir));
app.get(/^(?!\/api).*/, (req, res, next) => {
  res.sendFile(path.join(distDir, 'index.html'), (err) => {
    if (err) next();
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`GlaConnect API server running on http://localhost:${PORT}`);
  console.log(
    `Real Email OTP SMTP: ${
      isSmtpConfigured() ? 'CONFIGURED' : 'NOT CONFIGURED (set server/.env)'
    }`
  );
});
