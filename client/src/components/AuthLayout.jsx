import Logo from './Logo';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <div className="auth-card">
        <aside className="auth-aside">
          <div className="brand">
            <Logo />
            <span>User Authentication System</span>
          </div>

          <div className="aside-copy">
            <h2>Sign in once. Stay verified everywhere.</h2>
            <p>
              Passwords are hashed with bcrypt and every protected request is checked against a signed
              JSON Web Token.
            </p>
            <ul className="aside-list">
              <li>Bcrypt password hashing</li>
              <li>JWT session with 15 minute expiry</li>
              <li>Protected routes and role based access</li>
            </ul>
          </div>

          <p className="aside-foot">Built with React, Express, MongoDB, JWT and bcrypt.</p>
        </aside>

        <main className="auth-main">
          <div className="auth-head">
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          {children}
          <div className="auth-foot">{footer}</div>
        </main>
      </div>
    </div>
  );
}
