import React, { useState, useEffect } from 'react';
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

const Card = ({ children, className = '' }) => (
  <div
    className={`rounded-xl border border-zinc-800 bg-zinc-900/80 p-4 shadow-sm ${className}`}
  >
    {children}
  </div>
);

const Dashboard = () => {
  const [websites, setWebsites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [responseTimeData, setResponseTimeData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const websitesRes = await axios.get(`${config.API_URL}/websites`);
        setWebsites(websitesRes.data);

        try {
          const responseTimeRes = await axios.get(`${config.API_URL}/analytics/response-time`);
          const responseTimeHistory = responseTimeRes.data;
          if (responseTimeHistory && responseTimeHistory.length > 0) {
            setResponseTimeData({
              labels: responseTimeHistory.map((item) =>
                new Date(item.timestamp).toLocaleTimeString()
              ),
              datasets: [
                {
                  label: 'Response Time (ms)',
                  data: responseTimeHistory.map((item) => item.responseTime),
                  borderColor: 'rgb(56, 189, 248)',
                  backgroundColor: 'rgba(56, 189, 248, 0.1)',
                  tension: 0.1,
                },
              ],
            });
          }
        } catch (chartErr) {
          console.error('Error fetching response time data:', chartErr);
        }
      } catch (err) {
        console.error('Error fetching website data:', err);
        setError(
          'Failed to fetch dashboard data: ' + (err.response?.data?.message || err.message)
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-10 w-10 animate-spin text-sky-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="mt-4 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-red-200"
        role="alert"
      >
        {error}
      </div>
    );
  }

  const totalWebsites = websites.length;
  const upWebsites = websites.filter((w) => w.status === 'up').length;
  const downWebsites = websites.filter((w) => w.status === 'down').length;
  const unknownWebsites = websites.filter((w) => w.status !== 'up' && w.status !== 'down').length;
  const uptimePercentage = totalWebsites > 0 ? (upWebsites / totalWebsites) * 100 : 0;

  const statClass = (tone) => {
    if (tone === 'success') return 'text-emerald-400';
    if (tone === 'error') return 'text-red-400';
    if (tone === 'warn') return 'text-amber-400';
    return 'text-zinc-100';
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-zinc-50">Dashboard</h2>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <Card>
          <p className="text-sm text-zinc-400">Total Websites</p>
          <p className="mt-1 text-3xl font-semibold text-zinc-100">{totalWebsites}</p>
        </Card>
        <Card>
          <p className="text-sm text-zinc-400">Up Websites</p>
          <p className={`mt-1 text-3xl font-semibold ${statClass('success')}`}>{upWebsites}</p>
        </Card>
        <Card>
          <p className="text-sm text-zinc-400">Down Websites</p>
          <p className={`mt-1 text-3xl font-semibold ${statClass('error')}`}>{downWebsites}</p>
        </Card>
        <Card>
          <p className="text-sm text-zinc-400">Unknown</p>
          <p className={`mt-1 text-3xl font-semibold ${statClass('warn')}`}>{unknownWebsites}</p>
        </Card>
        <Card>
          <p className="text-sm text-zinc-400">Overall Uptime</p>
          <p className="mt-1 text-3xl font-semibold text-zinc-100">
            {uptimePercentage.toFixed(2)}%
          </p>
        </Card>
      </div>

      {responseTimeData && (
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

      <Card>
        <h3 className="mb-4 text-lg font-medium text-zinc-100">Recent Status Changes</h3>
        <div className="space-y-4">
          {websites.map((website) => (
            <div key={website._id} className="border-b border-zinc-800 pb-4 last:border-0 last:pb-0">
              <p className="font-medium text-zinc-100">
                {website.name} ({website.url})
              </p>
              <p
                className={`text-sm ${website.status === 'up' ? 'text-emerald-400' : website.status === 'down' ? 'text-red-400' : 'text-amber-400'}`}
              >
                Status: {website.status ? website.status.toUpperCase() : 'UNKNOWN'}
              </p>
              <p className="text-sm text-zinc-500">
                Last checked:{' '}
                {website.lastChecked
                  ? new Date(website.lastChecked).toLocaleString()
                  : 'Not checked yet'}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default Dashboard;
