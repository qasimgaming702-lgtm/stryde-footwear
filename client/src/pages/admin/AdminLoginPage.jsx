import React, { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { Lock, ArrowRight, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function AdminLoginPage() {
  const { admin, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('admin@stryde.com');
  const [password, setPassword] = useState('StrydeAdmin@2026');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (admin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      toast.success('Welcome to STRYDE Command Center');
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center p-3" style={{ background: '#0B0B0B', color: '#F5F3EE' }}>
      <div className="row g-0 w-100 overflow-hidden" style={{ maxWidth: 920, border: '1px solid rgba(255,255,255,0.12)', background: '#141414' }}>
        <div className="col-md-5 d-none d-md-block position-relative">
          <img src="/images/limited-edition.jpg" alt="STRYDE Admin" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          <div className="position-absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.9), rgba(0,0,0,0.25))' }} />
          <div className="position-absolute bottom-0 start-0 p-4">
            <div className="stryde-logo text-white mb-1">STRYDE <span className="stryde-logo-dot" /></div>
            <p className="small text-white-50 mb-0">Operations, Inventory &amp; Drop Management.</p>
          </div>
        </div>

        <div className="col-md-7 p-4 p-md-5 d-flex flex-column justify-content-center">
          <Link to="/" className="small text-secondary d-inline-flex align-items-center gap-1 mb-4">
            <ArrowLeft size={14} /> Back to Storefront
          </Link>

          <div className="d-inline-flex align-items-center gap-2 text-lime small fw-bold text-uppercase mb-2" style={{ fontFamily: 'var(--font-heading)', letterSpacing: '0.14em' }}>
            <Lock size={14} /> Protected Admin Portal
          </div>
          <h1 className="font-display fw-bold text-uppercase h3 text-white mb-2">Sign In</h1>
          <p className="small text-secondary mb-4">Authenticate to manage products, inventory, orders, and live analytics.</p>

          {error && <div className="alert alert-danger rounded-0 py-2 small">{error}</div>}

          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            <div>
              <label className="small text-secondary text-uppercase mb-1">Admin Email</label>
              <input type="email" required className="admin-input" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label className="small text-secondary text-uppercase mb-1">Password</label>
              <input type="password" required className="admin-input" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <button type="submit" className="btn-stryde btn-lime mt-2" disabled={submitting}>
              {submitting ? 'Authenticating...' : 'Enter Dashboard'} <ArrowRight size={16} />
            </button>
          </form>

          <div className="mt-4 p-3 small" style={{ background: '#0F0F0F', border: '1px solid rgba(217,255,67,0.22)' }}>
            <div className="text-lime fw-bold text-uppercase mb-1" style={{ fontSize: '0.68rem', letterSpacing: '0.1em' }}>Demo Credentials</div>
            <div className="text-secondary">Email: <code className="text-white">admin@stryde.com</code></div>
            <div className="text-secondary">Password: <code className="text-white">StrydeAdmin@2026</code></div>
          </div>
        </div>
      </div>
    </div>
  );
}
