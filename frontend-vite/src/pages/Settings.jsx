import React, { useState, useEffect, useContext } from 'react';
import { Loader2 } from 'lucide-react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import config from '../config';

const Panel = ({ title, children }) => (
  <div className="rounded-xl border border-zinc-800 bg-zinc-900/80 p-6 shadow-sm">
    <h2 className="text-lg font-semibold text-zinc-100">{title}</h2>
    <hr className="my-4 border-zinc-800" />
    {children}
  </div>
);

const inputClass =
  'mt-2 block w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-zinc-100 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500';

const Settings = () => {
  const { user } = useContext(AuthContext);
  const [profile, setProfile] = useState({
    username: '',
    email: '',
  });
  const [password, setPassword] = useState({
    current: '',
    new: '',
    confirm: '',
  });
  const [notifications, setNotifications] = useState({
    email: true,
    browser: true,
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setProfile({
        username: user.username || '',
        email: user.email || '',
      });
      fetchNotificationSettings();
    }
  }, [user]);

  const fetchNotificationSettings = async () => {
    try {
      const res = await axios.get(`${config.API_URL}/users/notifications`);
      setNotifications(res.data);
    } catch (err) {
      console.error('Error fetching notification settings:', err);
    }
  };

  const handleProfileChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const handlePasswordChange = (e) => {
    setPassword({
      ...password,
      [e.target.name]: e.target.value,
    });
  };

  const handleNotificationChange = (e) => {
    setNotifications({
      ...notifications,
      [e.target.name]: e.target.checked,
    });
  };

  const updateProfile = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      await axios.put(`${config.API_URL}/users/profile`, profile);

      setSuccess('Profile updated successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error updating profile:', err);
      setError('Failed to update profile: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const updatePassword = async (e) => {
    e.preventDefault();

    if (password.new !== password.confirm) {
      setError('New passwords do not match');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      await axios.put(`${config.API_URL}/users/password`, {
        currentPassword: password.current,
        newPassword: password.new,
      });

      setPassword({
        current: '',
        new: '',
        confirm: '',
      });

      setSuccess('Password updated successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error updating password:', err);
      setError('Failed to update password: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const updateNotifications = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      await axios.put(`${config.API_URL}/users/notifications`, notifications);

      setSuccess('Notification preferences updated successfully');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error updating notification settings:', err);
      setError(
        'Failed to update notification settings: ' + (err.response?.data?.message || err.message)
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleRow = (id, name, label) => (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-zinc-800 bg-zinc-950/50 px-4 py-3"
    >
      <span className="text-sm text-zinc-300">{label}</span>
      <input
        id={id}
        name={name}
        type="checkbox"
        checked={notifications[name]}
        onChange={handleNotificationChange}
        className="h-4 w-4 rounded border-zinc-600 bg-zinc-900 text-sky-500 focus:ring-2 focus:ring-sky-500"
      />
    </label>
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-zinc-50">Settings</h1>

      {success && (
        <div
          className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-emerald-200"
          role="status"
        >
          {success}
        </div>
      )}

      {error && (
        <div
          className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-red-200"
          role="alert"
        >
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Panel title="Profile Information">
            <form onSubmit={updateProfile} className="space-y-4">
              <div>
                <label htmlFor="username" className="text-sm text-zinc-400">
                  Username
                </label>
                <input
                  id="username"
                  name="username"
                  className={inputClass}
                  value={profile.username}
                  onChange={handleProfileChange}
                />
              </div>
              <div>
                <label htmlFor="email" className="text-sm text-zinc-400">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className={inputClass}
                  value={profile.email}
                  onChange={handleProfileChange}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-sky-400 disabled:opacity-60 cursor-not-allowed"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Update Profile'}
              </button>
            </form>
          </Panel>

          <Panel title="Change Password">
            <form onSubmit={updatePassword} className="space-y-4">
              <div>
                <label htmlFor="current" className="text-sm text-zinc-400">
                  Current Password
                </label>
                <input
                  id="current"
                  name="current"
                  type="password"
                  className={inputClass}
                  value={password.current}
                  onChange={handlePasswordChange}
                />
              </div>
              <div>
                <label htmlFor="new" className="text-sm text-zinc-400">
                  New Password
                </label>
                <input
                  id="new"
                  name="new"
                  type="password"
                  className={inputClass}
                  value={password.new}
                  onChange={handlePasswordChange}
                />
              </div>
              <div>
                <label htmlFor="confirm" className="text-sm text-zinc-400">
                  Confirm New Password
                </label>
                <input
                  id="confirm"
                  name="confirm"
                  type="password"
                  className={inputClass}
                  value={password.confirm}
                  onChange={handlePasswordChange}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-sky-400 disabled:opacity-60 cursor-not-allowed"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Change Password'}
              </button>
            </form>
          </Panel>
        </div>

        <Panel title="Notification Preferences">
          <div className="space-y-3">
            {toggleRow('notif-email', 'email', 'Email Notifications')}
            {toggleRow('notif-browser', 'browser', 'Browser Notifications')}
            <button
              type="button"
              onClick={updateNotifications}
              disabled={loading}
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-sky-400 disabled:opacity-60 cursor-not-allowed"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Save Preferences'}
            </button>
          </div>
        </Panel>
      </div>
    </div>
  );
};

export default Settings;
