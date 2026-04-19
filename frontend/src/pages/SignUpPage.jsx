import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const STEPS = { LOOKUP: 1, CONFIRM: 2, PASSWORD: 3, DONE: 4 };

export default function SignUpPage() {
  const [step, setStep] = useState(STEPS.LOOKUP);
  const [voterRecord, setVoterRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const lookupForm = useForm();
  const passwordForm = useForm();

  // Step 1: Look up voter ID
  const handleLookup = async (data) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/verify-voter', { voterId: data.voterId });
      setVoterRecord(res.data.data);
      setStep(STEPS.CONFIRM);
    } catch (err) {
      const msg = err.response?.data?.message || 'Something went wrong.';
      toast.error(msg);
      lookupForm.setError('voterId', { message: msg });
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Register with password
  const handleRegister = async (data) => {
    if (data.password !== data.confirmPassword) {
      passwordForm.setError('confirmPassword', { message: 'Passwords do not match.' });
      return;
    }
    setLoading(true);
    try {
      const res = await api.post('/auth/register', {
        voterId: voterRecord.voterId,
        password: data.password,
        confirmPassword: data.confirmPassword,
      });
      login(res.data.data.user, res.data.data.token);
      toast.success('Registration successful! Welcome to VoteSecure.');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: step === STEPS.CONFIRM ? 560 : 480 }}>
        {/* Logo */}
        <div className="auth-logo">
          <div className="auth-logo-icon">🗳️</div>
          <span className="auth-logo-text">VoteSecure</span>
        </div>

        {/* Step indicator */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
          {[1, 2, 3].map((s) => (
            <div key={s} style={{
              flex: 1, height: 4, borderRadius: '2px',
              background: step >= s
                ? 'linear-gradient(90deg, var(--primary-600), var(--accent-500))'
                : 'var(--bg-surface)',
              transition: 'background 0.4s ease',
            }} />
          ))}
        </div>

        {/* Step 1: Enter Voter ID */}
        {step === STEPS.LOOKUP && (
          <div className="fade-in">
            <h2 style={{ marginBottom: '0.5rem' }}>Create Account</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.9rem' }}>
              Enter your Voter ID to verify your electoral record.
            </p>
            <form onSubmit={lookupForm.handleSubmit(handleLookup)}>
              <div className="form-group">
                <label className="form-label">Voter ID</label>
                <input
                  className={`form-input ${lookupForm.formState.errors.voterId ? 'error' : ''}`}
                  placeholder="e.g. VTR-001"
                  {...lookupForm.register('voterId', { required: 'Voter ID is required.' })}
                />
                {lookupForm.formState.errors.voterId && (
                  <span className="form-error">⚠ {lookupForm.formState.errors.voterId.message}</span>
                )}
              </div>
              <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
                {loading ? 'Searching...' : 'Find My Record →'}
              </button>
            </form>
            <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Already registered? <Link to="/signin" style={{ color: 'var(--primary-400)', fontWeight: 600 }}>Sign In</Link>
            </p>
          </div>
        )}

        {/* Step 2: Confirm voter record */}
        {step === STEPS.CONFIRM && voterRecord && (
          <div className="fade-in">
            <h2 style={{ marginBottom: '0.5rem' }}>Confirm Your Details</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              Please verify the following record matches your identity.
            </p>

            <div className="voter-info-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '1.5rem' }}>✅</span>
                <h4>Record Found</h4>
              </div>
              <div className="voter-info-grid">
                <div className="voter-info-item">
                  <label>Voter ID</label>
                  <span>{voterRecord.voterId}</span>
                </div>
                <div className="voter-info-item">
                  <label>Full Name</label>
                  <span>{voterRecord.firstName} {voterRecord.lastName}</span>
                </div>
                <div className="voter-info-item">
                  <label>Email</label>
                  <span>{voterRecord.email}</span>
                </div>
                <div className="voter-info-item">
                  <label>Date of Birth</label>
                  <span>{voterRecord.dob}</span>
                </div>
                <div className="voter-info-item">
                  <label>Constituency</label>
                  <span>{voterRecord.constituency}</span>
                </div>
                <div className="voter-info-item">
                  <label>Gender</label>
                  <span>{voterRecord.gender}</span>
                </div>
                <div className="voter-info-item" style={{ gridColumn: '1 / -1' }}>
                  <label>Address</label>
                  <span>{voterRecord.address}</span>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn btn-secondary btn-full" onClick={() => { setStep(STEPS.LOOKUP); setVoterRecord(null); }}>
                ← That's Not Me
              </button>
              <button className="btn btn-primary btn-full" onClick={() => setStep(STEPS.PASSWORD)}>
                Yes, Continue →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Set password */}
        {step === STEPS.PASSWORD && (
          <div className="fade-in">
            <h2 style={{ marginBottom: '0.5rem' }}>Set Your Password</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.9rem' }}>
              Creating account for <strong style={{ color: 'var(--primary-400)' }}>{voterRecord?.firstName} {voterRecord?.lastName}</strong>
            </p>
            <form onSubmit={passwordForm.handleSubmit(handleRegister)}>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className={`form-input ${passwordForm.formState.errors.password ? 'error' : ''}`}
                  placeholder="Minimum 8 characters"
                  {...passwordForm.register('password', {
                    required: 'Password is required.',
                    minLength: { value: 8, message: 'Password must be at least 8 characters.' },
                    pattern: { value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, message: 'Must have uppercase, lowercase, and a number.' },
                  })}
                />
                {passwordForm.formState.errors.password && (
                  <span className="form-error">⚠ {passwordForm.formState.errors.password.message}</span>
                )}
                <span className="form-hint">Must contain uppercase, lowercase, and a number.</span>
              </div>
              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <input
                  type="password"
                  className={`form-input ${passwordForm.formState.errors.confirmPassword ? 'error' : ''}`}
                  placeholder="Re-enter password"
                  {...passwordForm.register('confirmPassword', { required: 'Please confirm your password.' })}
                />
                {passwordForm.formState.errors.confirmPassword && (
                  <span className="form-error">⚠ {passwordForm.formState.errors.confirmPassword.message}</span>
                )}
              </div>
              <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account →'}
              </button>
            </form>
            <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.8rem' }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setStep(STEPS.CONFIRM)}>← Back</button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
