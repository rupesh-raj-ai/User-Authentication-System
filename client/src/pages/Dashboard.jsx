import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { api, getToken } from '../api';

function decodePayload(token) {
  try {
    const part = token.split('.')[1];
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json);
  } catch (err) {
    return null;
  }
}

function formatDate(value) {
  if (!value) return '-';
  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [remaining, setRemaining] = useState(null);
  const [checkResult, setCheckResult] = useState(null);
  const [checkError, setCheckError] = useState('');
  const [users, setUsers] = useState([]);
  const [usersError, setUsersError] = useState('');

  const payload = useMemo(() => decodePayload(getToken() || ''), []);

  // Countdown for the token expiry (the bonus part of the assignment).
  useEffect(() => {
    if (!payload || !payload.exp) return undefined;

    function tick() {
      const seconds = Math.max(0, Math.floor(payload.exp - Date.now() / 1000));
      setRemaining(seconds);
    }

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [payload]);

  useEffect(() => {
    if (remaining === 0) {
      logout().then(() => navigate('/login', { replace: true }));
    }
  }, [remaining, logout, navigate]);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    api
      .listUsers()
      .then((data) => setUsers(data.users))
      .catch((err) => setUsersError(err.message));
  }, [user]);

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  async function testProtectedRoute() {
    setCheckError('');
    setCheckResult(null);
    try {
      const data = await api.me();
      setCheckResult(data);
    } catch (err) {
      setCheckError(err.message);
    }
  }

  const secondsLeft = remaining ?? 0;
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  return (
    <div className="dash-page">
      <header className="topbar">
        <div className="brand small">
          <Logo size={30} />
          <span>User Authentication System</span>
        </div>

        <div className="topbar-right">
          <div className="user-chip">
            <span className="avatar">{initials(user?.name)}</span>
            <span className="chip-name">{user?.name}</span>
          </div>
          <button className="btn ghost" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>

      <main className="dash-main">
        <section className="welcome">
          <h1>Hello, {user?.name?.split(' ')[0]}</h1>
          <p>You are signed in. This page is only reachable with a valid token.</p>
        </section>

        <section className="grid">
          <article className="card">
            <h2>Your account</h2>
            <dl className="details">
              <div>
                <dt>Name</dt>
                <dd>{user?.name}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{user?.email}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>
                  <span className={`tag ${user?.role}`}>{user?.role}</span>
                </dd>
              </div>
              <div>
                <dt>Member since</dt>
                <dd>{formatDate(user?.createdAt)}</dd>
              </div>
              <div>
                <dt>Last login</dt>
                <dd>{formatDate(user?.lastLoginAt)}</dd>
              </div>
            </dl>
          </article>

          <article className="card">
            <h2>Session</h2>
            <p className="muted">Your JWT is valid for a short window. When it runs out you are logged out automatically.</p>
            <div className="session-timer">
              <span className="timer-value">
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </span>
              <span className="timer-label">until the token expires</span>
            </div>
            <button className="btn secondary" onClick={testProtectedRoute}>
              Call protected route
            </button>
            {checkResult && (
              <pre className="code">{JSON.stringify(checkResult, null, 2)}</pre>
            )}
            {checkError && <div className="alert error">{checkError}</div>}
          </article>

          {user?.role === 'admin' && (
            <article className="card wide">
              <h2>Admin panel</h2>
              <p className="muted">Only accounts with the admin role can load this list.</p>
              {usersError && <div className="alert error">{usersError}</div>}
              {users.length > 0 && (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((row) => (
                      <tr key={row.id}>
                        <td>{row.name}</td>
                        <td>{row.email}</td>
                        <td>{row.role}</td>
                        <td>{formatDate(row.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </article>
          )}
        </section>
      </main>
    </div>
  );
}
