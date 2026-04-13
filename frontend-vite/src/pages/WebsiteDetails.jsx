import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Loader2 } from 'lucide-react';
import axios from 'axios';
import config from '../config';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const tabHashes = ['#performance', '#alerts', '#history'];

const WebsiteDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const [website, setWebsite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  const [responseTimeData, setResponseTimeData] = useState(null);
  const [statusHistory, setStatusHistory] = useState([]);
  const [alertError, setAlertError] = useState('');
  const [alertSuccess, setAlertSuccess] = useState('');
  const [testAlertLoading, setTestAlertLoading] = useState(false);

  useEffect(() => {
    const hash = location.hash;
    if (hash === '#performance') {
      setActiveTab(0);
    } else if (hash === '#alerts') {
      setActiveTab(1);
    } else if (hash === '#history') {
      setActiveTab(2);
    }
  }, [location]);

  useEffect(() => {
    fetchWebsiteDetails();
  }, [id]);

  const fetchWebsiteDetails = async () => {
    try {
      setLoading(true);
      setError('');

      if (!id) {
        setError('Invalid website ID');
        setLoading(false);
        return;
      }

      const websiteRes = await axios.get(`${config.API_URL}/websites/${id}?includeOwner=true`);

      if (!websiteRes.data) {
        setError('Website not found');
        setLoading(false);
        return;
      }

      setWebsite(websiteRes.data);

      const [responseTimeRes, statusHistoryRes, downtimeRes] = await Promise.all([
        axios.get(`${config.API_URL}/analytics/${id}/response-time`),
        axios.get(`${config.API_URL}/analytics/${id}/status-history`),
        axios.get(`${config.API_URL}/analytics/${id}/downtime`),
      ]);

      const responseTimeHistory = responseTimeRes.data || [];
      setResponseTimeData({
        labels: responseTimeHistory.map((item) => new Date(item.timestamp).toLocaleTimeString()),
        datasets: [
          {
            label: 'Response Time (ms)',
            data: responseTimeHistory.map((item) => item.responseTime),
            borderColor: 'rgb(75, 192, 192)',
            tension: 0.1,
          },
        ],
      });

      setStatusHistory(statusHistoryRes.data || []);
      void downtimeRes;
    } catch (err) {
      console.error('Error fetching website details:', err);
      setError('Failed to fetch website details: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (index) => {
    setActiveTab(index);
    window.history.replaceState(null, '', `${location.pathname}${tabHashes[index]}`);
  };

  const handleAlertToggle = async () => {
    try {
      setAlertError('');
      setAlertSuccess('');

      const newEmailSetting = !(website.alerts?.email || false);

      setWebsite({
        ...website,
        alerts: {
          ...website.alerts,
          email: newEmailSetting,
        },
      });

      const response = await axios.put(`${config.API_URL}/alerts/${id}`, {
        email: newEmailSetting,
      });

      console.log('Alert toggle response:', response);
      setAlertSuccess(`Email alerts ${newEmailSetting ? 'enabled' : 'disabled'}`);
    } catch (err) {
      console.error('Alert toggle error:', err);

      setWebsite({
        ...website,
        alerts: {
          ...website.alerts,
          email: !(website.alerts?.email || false),
        },
      });

      setAlertError(
        'Failed to update alert settings: ' + (err.response?.data?.message || err.message)
      );
    }
  };

  const handleWebhookChange = async (webhookUrl) => {
    try {
      setAlertError('');
      setAlertSuccess('');

      await axios.put(`${config.API_URL}/alerts/${id}`, {
        webhook: webhookUrl,
      });

      setWebsite({
        ...website,
        alerts: {
          ...website.alerts,
          webhook: webhookUrl,
        },
      });

      setAlertSuccess('Webhook URL updated successfully');
    } catch (err) {
      console.error('Webhook update error:', err);
      setAlertError(
        'Failed to update webhook URL: ' + (err.response?.data?.message || err.message)
      );
    }
  };

  const handleTestAlert = async () => {
    if (!website.alerts?.email) {
      setAlertError('Email alerts are not enabled. Please enable email alerts first.');
      return;
    }

    try {
      setAlertError('');
      setAlertSuccess('');
      setTestAlertLoading(true);

      const response = await axios.post(`${config.API_URL}/alerts/${id}/test`);

      console.log('Test alert response:', response);
      setAlertSuccess('Test alert sent successfully! Please check your email inbox.');
    } catch (err) {
      console.error('Test alert error:', err);
      setAlertError('Failed to send test alert: ' + (err.response?.data?.message || err.message));
    } finally {
      setTestAlertLoading(false);
    }
  };

  const handleFirebaseTestAlert = async () => {
    if (!website.alerts?.email) {
      setAlertError('Email alerts are not enabled. Please enable email alerts first.');
      return;
    }

    try {
      setAlertError('');
      setAlertSuccess('');
      setTestAlertLoading(true);

      const response = await axios.post(`${config.API_URL}/alerts/${id}/test-firebase`);

      console.log('Firebase test alert response:', response.data);
      setAlertSuccess('Firebase email alert queued successfully! Please check your email inbox.');
    } catch (err) {
      console.error('Firebase test alert error:', err);
      setAlertError(
        'Failed to send Firebase test alert: ' + (err.response?.data?.error || err.message)
      );
    } finally {
      setTestAlertLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-10 w-10 animate-spin text-sky-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-red-200" role="alert">
        {error}
      </div>
    );
  }

  if (!website) {
    return (
      <div className="mt-8 space-y-4">
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-red-200" role="alert">
          Website not found or data could not be loaded.
        </div>
        <button
          type="button"
          onClick={() => window.history.back()}
          className="rounded-lg border border-zinc-600 px-4 py-2 text-sm text-zinc-200 hover:bg-zinc-800"
        >
          Go Back
        </button>
      </div>
    );
  }

  const statusTextClass =
    website.status === 'up'
      ? 'text-emerald-400'
      : website.status === 'down'
        ? 'text-red-400'
        : 'text-amber-400';

  const tabBtn = (index, label) => (
    <button
      key={label}
      type="button"
      onClick={() => handleTabChange(index)}
      className={`border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
        activeTab === index
          ? 'border-sky-400 text-sky-300'
          : 'border-transparent text-zinc-400 hover:text-zinc-200'
      }`}
    >
      {label}
    </button>
  );

  const Card = ({ children, className = '' }) => (
    <div className={`rounded-xl border border-zinc-800 bg-zinc-900/80 p-4 ${className}`}>{children}</div>
  );

  const inputClass =
    'mt-1 block w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-zinc-100 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-50 sm:text-3xl">{website.name}</h1>
        <p className="mt-1 text-zinc-400">
          <a
            href={website.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-400 hover:text-sky-300"
          >
            {website.url}
          </a>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <p className="text-sm text-zinc-400">Status</p>
          <p className={`mt-1 text-3xl font-semibold ${statusTextClass}`}>
            {website.status ? website.status.toUpperCase() : 'UNKNOWN'}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-zinc-400">Response Time</p>
          <p className="mt-1 text-3xl font-semibold text-zinc-100">
            {website.responseTime ? `${website.responseTime}ms` : 'N/A'}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-zinc-400">Uptime (24h)</p>
          <p className="mt-1 text-3xl font-semibold text-zinc-100">
            {website.uptime ? `${website.uptime.toFixed(2)}%` : 'N/A'}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-zinc-400">Last Checked</p>
          <p className="mt-1 text-xl font-medium text-zinc-100">
            {website.lastChecked ? new Date(website.lastChecked).toLocaleString() : 'Not checked yet'}
          </p>
        </Card>
      </div>

      <div className="flex flex-wrap border-b border-zinc-800">
        {tabBtn(0, 'Performance')}
        {tabBtn(1, 'Alerts')}
        {tabBtn(2, 'History')}
      </div>

      {activeTab === 0 && responseTimeData && (
        <Card>
          <h3 className="mb-4 text-lg font-medium text-zinc-100">Response Time Trend</h3>
          <div className="h-[300px]">
            <Line
              data={responseTimeData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  y: {
                    beginAtZero: true,
                    title: {
                      display: true,
                      text: 'Response Time (ms)',
                    },
                  },
                },
              }}
            />
          </div>
        </Card>
      )}

      {activeTab === 1 && (
        <Card>
          <h3 className="mb-6 text-lg font-medium text-zinc-100">Alert Settings</h3>
          <div className="space-y-8">
            <div>
              <h4 className="text-base font-medium text-zinc-200">Email Notifications</h4>
              <label className="mt-3 flex flex-wrap items-center gap-3">
                <span className="text-zinc-300">Receive email alerts when website status changes</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={website.alerts?.email || false}
                  onClick={handleAlertToggle}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                    website.alerts?.email ? 'bg-sky-600' : 'bg-zinc-700'
                  }`}
                >
                  <span
                    className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white transition-transform ${
                      website.alerts?.email ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </label>
              <p className="mt-2 text-sm text-zinc-500">
                {website.alerts?.email
                  ? `Email alerts are enabled. You will receive notifications at: ${website.owner?.email || 'your registered email'}`
                  : 'Email alerts are currently disabled. Toggle the switch to enable.'}
              </p>
            </div>

            <div>
              <p className="text-zinc-300">Webhook URL</p>
              <input
                className={inputClass}
                value={website.alerts?.webhook || ''}
                onChange={(e) =>
                  setWebsite({
                    ...website,
                    alerts: {
                      ...website.alerts,
                      webhook: e.target.value,
                    },
                  })
                }
                placeholder="https://your-webhook-url.com"
              />
              <p className="mt-1 text-xs text-zinc-500">Enter a webhook URL to receive alerts</p>
              <button
                type="button"
                onClick={() => handleWebhookChange(website.alerts?.webhook || '')}
                className="mt-3 rounded-lg border border-sky-500/50 bg-transparent px-4 py-2 text-sm font-medium text-sky-400 hover:bg-sky-500/10"
              >
                Save Webhook URL
              </button>
            </div>

            <div>
              <h4 className="text-base font-medium text-zinc-200">Test Email Notifications</h4>
              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleTestAlert}
                  disabled={testAlertLoading || !website.alerts?.email}
                  className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-sky-400 disabled:opacity-50"
                >
                  {testAlertLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {testAlertLoading ? 'Sending…' : 'Send Test Email (Nodemailer)'}
                </button>
                <button
                  type="button"
                  onClick={handleFirebaseTestAlert}
                  disabled={testAlertLoading || !website.alerts?.email}
                  className="inline-flex items-center gap-2 rounded-lg bg-pink-600 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-500 disabled:opacity-50"
                >
                  {testAlertLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {testAlertLoading ? 'Sending…' : 'Send Test Email (Firebase)'}
                </button>
              </div>
              <p className="mt-2 text-sm text-zinc-500">
                {website.alerts?.email
                  ? 'Send a test email to verify your notification settings are working correctly.'
                  : 'Enable email alerts above to send test notifications.'}
              </p>
            </div>

            {alertSuccess && (
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-emerald-200">
                <div className="flex justify-between gap-2">
                  <span>{alertSuccess}</span>
                  <button type="button" className="text-sm underline" onClick={() => setAlertSuccess('')}>
                    Dismiss
                  </button>
                </div>
              </div>
            )}
            {alertError && (
              <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-red-200">
                <div className="flex justify-between gap-2">
                  <span>{alertError}</span>
                  <button type="button" className="text-sm underline" onClick={() => setAlertError('')}>
                    Dismiss
                  </button>
                </div>
              </div>
            )}
          </div>
        </Card>
      )}

      {activeTab === 2 && (
        <Card>
          <h3 className="mb-4 text-lg font-medium text-zinc-100">Status History</h3>
          <div className="max-h-[400px] space-y-2 overflow-y-auto">
            {statusHistory.map((entry, index) => (
              <div
                key={index}
                className={`flex flex-col justify-between gap-2 rounded-lg px-3 py-2 sm:flex-row sm:items-center ${
                  entry.status === 'up' ? 'bg-emerald-500/15' : 'bg-red-500/15'
                }`}
              >
                <span className="text-sm text-zinc-200">{new Date(entry.timestamp).toLocaleString()}</span>
                <span className="text-sm text-zinc-300">
                  Status: {entry.status.toUpperCase()} (Code: {entry.statusCode || 'N/A'})
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default WebsiteDetails;
