import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Mail,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  CalendarDays,
  Users,
  Lock,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import {
  GLA_EMAIL_REGEX,
  GLA_DEPARTMENTS,
  GLA_YEARS,
} from '../data/campusData';
import { apiRequest } from '../utils/api';

export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'otp'
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Signup fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [department, setDepartment] = useState(GLA_DEPARTMENTS[0]);
  const [year, setYear] = useState(GLA_YEARS[2]);
  const [signupPassword, setSignupPassword] = useState('');

  // OTP & Server state
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpMessage, setOtpMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [smtpNeedsSetup, setSmtpNeedsSetup] = useState(false);
  const [health, setHealth] = useState({ checked: false, smtpConfigured: false, offline: false });

  useEffect(() => {
    apiRequest('/api/health')
      .then((res) =>
        setHealth({ checked: true, smtpConfigured: Boolean(res.smtpConfigured), offline: false })
      )
      .catch(() =>
        setHealth({ checked: true, smtpConfigured: false, offline: true })
      );
  }, []);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      });
      onAuthenticated(data.token, data.bootstrap);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const requestOtp = async () => {
    setError('');
    setSmtpNeedsSetup(false);
    const trimmedEmail = email.trim().toLowerCase();

    if (!GLA_EMAIL_REGEX.test(trimmedEmail)) {
      setError(
        'Access Restricted: Only official GLA University emails ending with @gla.ac.in can register.'
      );
      return;
    }

    setLoading(true);
    try {
      const data = await apiRequest('/api/auth/request-otp', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          email: trimmedEmail,
          username,
          department,
          year,
          password: signupPassword,
        }),
      });
      setOtpMessage(data.message);
      setEnteredOtp('');
      setMode('otp');
    } catch (err) {
      if (err.code === 'SMTP_NOT_CONFIGURED') {
        setSmtpNeedsSetup(true);
      }
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    await requestOtp();
  };

  const handleOtpVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/api/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: enteredOtp.trim(),
        }),
      });
      onAuthenticated(data.token, data.bootstrap);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const quickDemoLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          identifier: 'aarav.sharma_cs23@gla.ac.in',
          password: 'gla123',
        }),
      });
      onAuthenticated(data.token, data.bootstrap);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-grid">
        {/* Left Campus Showcase */}
        <div className="auth-hero-pane">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
            <span className="wordmark" style={{ fontSize: 52 }}>
              GlaConnect
            </span>
            <span className="campus-pill" style={{ fontSize: 12, padding: '4px 10px' }}>
              GLA CAMPUS ONLY
            </span>
          </div>

          <p
            style={{
              fontSize: 17,
              lineHeight: 1.6,
              color: 'var(--text-secondary)',
              marginBottom: 24,
            }}
          >
            Your private Instagram-style campus network for{' '}
            <strong style={{ color: 'var(--text-primary)' }}>
              GLA University, Mathura
            </strong>
            . Share stories, reels, campus moments, clubs, fests, and official notices — exclusively for verified{' '}
            <code>@gla.ac.in</code> members.
          </p>

          <div style={{ display: 'grid', gap: 12 }}>
            <div className="campus-card" style={{ padding: 14, flexDirection: 'row', alignItems: 'center' }}>
              <ShieldCheck size={22} color="#0095f6" />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>Real @gla.ac.in Email OTP Verification</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  Backend verifies active university email via real SMTP OTP + encrypted sessions.
                </div>
              </div>
            </div>

            <div className="campus-card" style={{ padding: 14, flexDirection: 'row', alignItems: 'center' }}>
              <CalendarDays size={22} color="#ec4899" />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>GLA Events & Club Hub</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  Spandan, Hackathons, Datum, Ninad, T&P notices, and Campus Guide in one place.
                </div>
              </div>
            </div>

            <div className="campus-card" style={{ padding: 14, flexDirection: 'row', alignItems: 'center' }}>
              <Users size={22} color="#22c55e" />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>Shared Campus Database</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  Posts, stories, likes, comments, and DMs persist across phones and laptops.
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Auth Card */}
        <div>
          <div className="auth-card">
            <div style={{ textAlign: 'center', marginBottom: 18 }}>
              <div className="wordmark" style={{ fontSize: 44, marginBottom: 4 }}>
                GlaConnect
              </div>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12,
                  color: 'var(--text-secondary)',
                }}
              >
                <Lock size={13} />
                Verified <strong>@gla.ac.in</strong> Campus Network
              </div>
              {health.checked && (
                <div style={{ marginTop: 8 }}>
                  <span
                    className="campus-pill"
                    style={{
                      fontSize: 10,
                      color: health.offline
                        ? '#ff6b78'
                        : health.smtpConfigured
                          ? '#22c55e'
                          : '#f59e0b',
                      borderColor: health.offline
                        ? 'rgba(237,73,86,0.4)'
                        : health.smtpConfigured
                          ? 'rgba(34,197,94,0.4)'
                          : 'rgba(245,158,11,0.4)',
                      background: 'transparent',
                    }}
                  >
                    {health.offline
                      ? 'Backend offline — run npm run dev'
                      : health.smtpConfigured
                        ? 'Real SMTP Email OTP: Active'
                        : 'SMTP Config Needed in server/.env for Email OTP'}
                  </span>
                </div>
              )}
            </div>

            {error && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: 'rgba(237, 73, 86, 0.12)',
                  border: '1px solid rgba(237, 73, 86, 0.4)',
                  color: '#ff6b78',
                  fontSize: 13,
                  marginBottom: 14,
                }}
              >
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div>{error}</div>
                  {smtpNeedsSetup && (
                    <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      Copy <code>server/.env.example</code> to <code>server/.env</code> and set{' '}
                      <code>SMTP_USER</code> &amp; <code>SMTP_PASS</code> (e.g. Gmail App Password), then restart <code>npm run dev</code>.
                    </div>
                  )}
                </div>
              </div>
            )}

            {mode === 'login' && (
              <form onSubmit={handleLoginSubmit} style={{ display: 'grid', gap: 10 }}>
                <input
                  className="input-field"
                  type="text"
                  placeholder="GLA Email (@gla.ac.in) or username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
                <input
                  className="input-field"
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  className="btn-primary"
                  type="submit"
                  disabled={loading}
                  style={{ marginTop: 4, padding: '10px 16px' }}
                >
                  {loading && <Loader2 size={15} />}
                  Log in
                </button>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    margin: '10px 0',
                    color: 'var(--text-muted)',
                    fontSize: 12,
                  }}
                >
                  <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                  OR
                  <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
                </div>

                <button
                  type="button"
                  className="btn-secondary"
                  disabled={loading}
                  onClick={quickDemoLogin}
                  style={{ padding: '10px 16px' }}
                >
                  <Sparkles size={15} color="#0095f6" />
                  Instant Demo Login (aarav.cse26)
                </button>
                <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', margin: '4px 0 0' }}>
                  Demo credentials: <code>aarav.sharma_cs23@gla.ac.in</code> / <code>gla123</code>
                </p>
              </form>
            )}

            {mode === 'signup' && (
              <form onSubmit={handleSignupSubmit} style={{ display: 'grid', gap: 10 }}>
                <input
                  className="input-field"
                  type="text"
                  placeholder="Full Name (e.g. Abhishek Kumar)"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <div>
                  <input
                    className="input-field"
                    type="email"
                    placeholder="Active Campus Email (e.g. name_cs24@gla.ac.in)"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <div
                    style={{
                      fontSize: 11,
                      marginTop: 5,
                      color:
                        email && !GLA_EMAIL_REGEX.test(email.trim())
                          ? '#ff6b78'
                          : 'var(--text-secondary)',
                    }}
                  >
                    {email && !GLA_EMAIL_REGEX.test(email.trim())
                      ? 'Must end with @gla.ac.in'
                      : 'We will send a real 6-digit OTP to this @gla.ac.in inbox.'}
                  </div>
                </div>
                <input
                  className="input-field"
                  type="text"
                  placeholder="Username (e.g. abhishek.cs24)"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <select
                    className="input-field"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  >
                    {GLA_DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                  <select
                    className="input-field"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                  >
                    {GLA_YEARS.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  className="input-field"
                  type="password"
                  placeholder="Create Password (min 5 chars)"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  required
                />
                <button
                  className="btn-primary"
                  type="submit"
                  disabled={loading}
                  style={{ marginTop: 4, padding: '10px 16px' }}
                >
                  {loading ? 'Sending OTP...' : 'Send Real OTP to @gla.ac.in'}
                </button>
              </form>
            )}

            {mode === 'otp' && (
              <form onSubmit={handleOtpVerify} style={{ display: 'grid', gap: 12 }}>
                <div
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    background: 'rgba(0, 149, 246, 0.1)',
                    border: '1px solid rgba(0, 149, 246, 0.35)',
                    fontSize: 13,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 4 }}>
                    <Mail size={15} color="#0095f6" />
                    Check your @gla.ac.in Inbox
                  </div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
                    {otpMessage || `Enter the 6-digit verification code sent to ${email}.`}
                  </div>
                </div>

                <input
                  className="input-field"
                  type="text"
                  maxLength={6}
                  placeholder="Enter 6-digit OTP"
                  value={enteredOtp}
                  onChange={(e) => setEnteredOtp(e.target.value)}
                  style={{ textAlign: 'center', letterSpacing: 4, fontWeight: 700, fontSize: 18 }}
                  required
                />

                <button
                  className="btn-primary"
                  type="submit"
                  disabled={loading}
                  style={{ padding: '10px 16px' }}
                >
                  <CheckCircle2 size={16} />
                  {loading ? 'Verifying...' : 'Verify OTP & Create Account'}
                </button>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={loading}
                    onClick={requestOtp}
                  >
                    <RefreshCw size={14} /> Resend OTP
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={loading}
                    onClick={() => {
                      setMode('signup');
                      setError('');
                    }}
                  >
                    Edit Email
                  </button>
                </div>
              </form>
            )}
          </div>

          <div
            className="auth-card"
            style={{ marginTop: 12, padding: 16, textAlign: 'center', fontSize: 14 }}
          >
            {mode === 'login' ? (
              <>
                Have a GLA University email?{' '}
                <button
                  type="button"
                  className="text-btn-blue"
                  onClick={() => {
                    setMode('signup');
                    setError('');
                    setSmtpNeedsSetup(false);
                  }}
                >
                  Sign up with @gla.ac.in
                </button>
              </>
            ) : (
              <>
                Already verified on GlaConnect?{' '}
                <button
                  type="button"
                  className="text-btn-blue"
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setSmtpNeedsSetup(false);
                  }}
                >
                  Log in
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
