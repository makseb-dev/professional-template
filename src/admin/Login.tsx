import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signin } from '../api/agency';

export function Login() {
  const navigate = useNavigate();
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signin(emailOrPhone.trim(), password);
      navigate('/admin');
    } catch (err) {
      setError((err as Error).message || 'Sign in failed');
      setLoading(false);
    }
  };

  return (
    <main className="login-screen">
      <form className="login-card" onSubmit={submit}>
        <h1>Agency dashboard</h1>
        {error && <div className="error-banner" role="alert">{error}</div>}
        <div className="field">
          <label htmlFor="login-email">Email or phone</label>
          <input
            id="login-email" type="text" value={emailOrPhone} required autoComplete="username"
            onChange={(e) => setEmailOrPhone(e.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password" type="password" value={password} required
            autoComplete="current-password" onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </main>
  );
}
