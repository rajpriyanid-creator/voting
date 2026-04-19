import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function SignInPage() {
  const [loading, setLoading] = useState(false);
  const { login, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || null;

  const { register, handleSubmit, formState: { errors }, setError } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', {
        voterId: data.voterId.trim().toUpperCase(),
        password: data.password,
      });
      login(res.data.data.user, res.data.data.token);
      toast.success(`Welcome back, ${res.data.data.user.firstName}!`);
      const role = res.data.data.user.role;
      navigate(from || (role === 'admin' ? '/admin' : '/dashboard'), { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Check your credentials.';
      toast.error(msg);
      setError('voterId', { message: ' ' });
      setError('password', { message: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">🗳️</div>
          <span className="auth-logo-text">VoteSecure</span>
        </div>

        <h2 style={{ textAlign: 'center', marginBottom: '0.5rem' }}>Welcome Back</h2>
        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginBottom: '2rem', fontSize: '0.9rem' }}>
          Sign in with your Voter ID and password.
        </p>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="form-group">
            <label className="form-label">Voter ID</label>
            <input
              className={`form-input ${errors.voterId ? 'error' : ''}`}
              placeholder="e.g. VTR-001"
              {...register('voterId', { required: 'Voter ID is required.' })}
            />
            {errors.voterId && errors.voterId.message !== ' ' && (
              <span className="form-error">⚠ {errors.voterId.message}</span>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Password</span>
            </label>
            <input
              type="password"
              className={`form-input ${errors.password ? 'error' : ''}`}
              placeholder="Your password"
              {...register('password', { required: 'Password is required.' })}
            />
            {errors.password && (
              <span className="form-error">⚠ {errors.password.message}</span>
            )}
          </div>

          <button type="submit" className="btn btn-primary btn-full btn-lg" style={{ marginTop: '0.5rem' }} disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In →'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          Don't have an account?{' '}
          <Link to="/signup" style={{ color: 'var(--primary-400)', fontWeight: 600 }}>Create Account</Link>
        </p>

        <div style={{
          marginTop: '2rem', padding: '1rem', background: 'rgba(59,130,246,0.06)',
          borderRadius: 'var(--radius-md)', border: '1px solid rgba(59,130,246,0.15)',
          fontSize: '0.8rem', color: 'var(--text-muted)',
        }}>
          <strong style={{ color: 'var(--primary-400)' }}>Admin?</strong> Use Voter ID: <code>ADMIN-001</code> and your admin password.
        </div>
      </div>
    </div>
  );
}
