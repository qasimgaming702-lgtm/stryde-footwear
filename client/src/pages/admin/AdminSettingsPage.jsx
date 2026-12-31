import React, { useEffect, useState } from 'react';
import { Save, Lock } from 'lucide-react';
import AdminLayout from '../../components/AdminLayout';
import { api } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function AdminSettingsPage() {
  const toast = useToast();
  const [settings, setSettings] = useState({});
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/admin/settings').then((d) => setSettings(d.settings || {})).catch((e) => toast.error(e.message));
  }, [toast]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/admin/settings', { settings });
      toast.success('Store settings saved!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePw = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/auth/change-password', pwForm);
      toast.success(res.message || 'Password updated!');
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <AdminLayout title="Store Settings" subtitle="Configure brand metadata, shipping thresholds, and security">
      <div className="row g-4">
        <div className="col-lg-7">
          <div className="admin-card">
            <h3 className="h6 font-display text-uppercase text-white mb-3 pb-2 border-bottom border-secondary border-opacity-25">
              General Configuration
            </h3>
            <form onSubmit={handleSaveSettings} className="d-flex flex-column gap-3">
              {[
                ['store_name', 'Store Name'],
                ['tagline', 'Brand Tagline'],
                ['support_email', 'Support Email'],
                ['support_phone', 'Support Phone'],
                ['free_shipping_threshold', 'Free Shipping Threshold ($)'],
                ['shipping_fee', 'Standard Shipping Fee ($)'],
                ['announcement_text', 'Announcement Bar Text'],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="small text-secondary mb-1">{label}</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={settings[key] || ''}
                    onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
                  />
                </div>
              ))}
              <button type="submit" className="btn-stryde btn-lime align-self-start" disabled={saving}>
                <Save size={15} /> {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </form>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="admin-card">
            <h3 className="h6 font-display text-uppercase text-white mb-3 pb-2 border-bottom border-secondary border-opacity-25 d-inline-flex align-items-center gap-2">
              <Lock size={15} className="text-lime" /> Security &amp; Password
            </h3>
            <form onSubmit={handleChangePw} className="d-flex flex-column gap-3">
              <div>
                <label className="small text-secondary mb-1">Current Password</label>
                <input type="password" required className="admin-input" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} />
              </div>
              <div>
                <label className="small text-secondary mb-1">New Password (min 8 chars)</label>
                <input type="password" required minLength={8} className="admin-input" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} />
              </div>
              <button type="submit" className="btn-stryde btn-outline-light align-self-start">Update Password</button>
            </form>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
