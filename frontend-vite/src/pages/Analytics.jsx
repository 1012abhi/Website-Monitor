import React, { useState, useEffect } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Loader2 } from 'lucide-react';
import axios from 'axios';
import config from '../config';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const Analytics = () => {
  const [websites, setWebsites] = useState([]);
  const [selectedWebsite, setSelectedWebsite] = useState('');
  const [timePeriod, setTimePeriod] = useState(24);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [responseTimeData, setResponseTimeData] = useState(null);
  const [uptimeData, setUptimeData] = useState(null);
  const [downtimeData, setDowntimeData] = useState(null);
  const [useMockData, setUseMockData] = useState(false);

  useEffect(() => {
    fetchWebsites();

    const checkApiConnection = async () => {
      try {
        const response = await axios.get(`${config.API_URL}/status`);
        console.log('API status check:', response.data);
      } catch (err) {
        console.error('API connection check failed:', err);
        console.log('API base URL:', config.API_URL);
      }
    };

    checkApiConnection();
  }, []);

  useEffect(() => {
    if (useMockData) {
      setError('');
      generateMockData();
    } else if (selectedWebsite) {
      fetchAnalytics();
    }
  }, [useMockData, selectedWebsite, timePeriod]);

  const fetchWebsites = async () => {
    try {
      const response = await axios.get(`${config.API_URL}/websites`);
      setWebsites(response.data);
      if (response.data.length > 0) {
        setSelectedWebsite(response.data[0]._id);
      }
    } catch (err) {
      console.error('Error fetching websites:', err);
      setError('Failed to fetch websites');
    } finally {
      setLoading(false);
    }
  };

  const generateMockData = () => {
    const mockResponseTimeData = {
      labels: Array.from({ length: 24 }, (_, i) =>
        new Date(Date.now() - (23 - i) * 3600000).toLocaleTimeString()
      ),
      datasets: [
        {
          label: 'Response Time (ms)',
          data: Array.from({ length: 24 }, () => Math.floor(Math.random() * 500) + 100),
          borderColor: 'rgb(75, 192, 192)',
          tension: 0.1,
        },
      ],
    };

    const mockUptimeData = {
      labels: ['Uptime'],
      datasets: [
        {
          label: 'Uptime Percentage',
          data: [Math.floor(Math.random() * 10) + 90],
          backgroundColor: 'rgba(75, 192, 192, 0.5)',
        },
      ],
    };

    const mockDowntimeData = {
      labels: Array.from({ length: 5 }, (_, i) =>
        new Date(Date.now() - i * 86400000).toLocaleString()
      ),
      datasets: [
        {
          label: 'Downtime Incidents',
          data: Array.from({ length: 5 }, () => 1),
          backgroundColor: 'rgba(255, 99, 132, 0.5)',
        },
      ],
    };

    setResponseTimeData(mockResponseTimeData);
    setUptimeData(mockUptimeData);
    setDowntimeData(mockDowntimeData);
  };

  const fetchAnalytics = async () => {
    try {
      setError('');

      let responseTimeRes;
      let uptimeRes;
      let downtimeRes;

      try {
        [responseTimeRes, uptimeRes, downtimeRes] = await Promise.all([
          axios.get(
            `${config.API_URL}/websites/${selectedWebsite}/analytics/response-time?period=${timePeriod}`
          ),
          axios.get(
            `${config.API_URL}/websites/${selectedWebsite}/analytics/uptime?period=${timePeriod}`
          ),
          axios.get(
            `${config.API_URL}/websites/${selectedWebsite}/analytics/downtime?period=${timePeriod}`
          ),
        ]);
      } catch (firstErr) {
        try {
          [responseTimeRes, uptimeRes, downtimeRes] = await Promise.all([
            axios.get(
              `${config.API_URL}/analytics/${selectedWebsite}/response-time?period=${timePeriod}`
            ),
            axios.get(`${config.API_URL}/analytics/${selectedWebsite}/uptime?period=${timePeriod}`),
            axios.get(
              `${config.API_URL}/analytics/${selectedWebsite}/downtime?period=${timePeriod}`
            ),
          ]);
        } catch (secondErr) {
          [responseTimeRes, uptimeRes, downtimeRes] = await Promise.all([
            axios.get(
              `${config.API_URL}/api/analytics/response-time/${selectedWebsite}?period=${timePeriod}`
            ),
            axios.get(
              `${config.API_URL}/api/analytics/uptime/${selectedWebsite}?period=${timePeriod}`
            ),
            axios.get(
              `${config.API_URL}/api/analytics/downtime/${selectedWebsite}?period=${timePeriod}`
            ),
          ]);
        }
      }

      const responseTimeHistory = responseTimeRes.data;
      if (responseTimeHistory && Array.isArray(responseTimeHistory) && responseTimeHistory.length > 0) {
        setResponseTimeData({
          labels: responseTimeHistory.map((item) => new Date(item.timestamp).toLocaleTimeString()),
          datasets: [
            {
              label: 'Response Time (ms)',
              data: responseTimeHistory.map((item) => item.responseTime),
              borderColor: 'rgb(75, 192, 192)',
              backgroundColor: 'rgba(75, 192, 192, 0.2)',
              tension: 0.1,
              fill: true,
            },
          ],
        });
      } else {
        setResponseTimeData({
          labels: [],
          datasets: [
            {
              label: 'Response Time (ms)',
              data: [],
              borderColor: 'rgb(75, 192, 192)',
              tension: 0.1,
            },
          ],
        });
      }

      if (uptimeRes.data && typeof uptimeRes.data.uptime === 'number') {
        setUptimeData({
          labels: ['Uptime'],
          datasets: [
            {
              label: 'Uptime Percentage',
              data: [uptimeRes.data.uptime],
              backgroundColor: 'rgba(75, 192, 192, 0.5)',
            },
          ],
        });
      } else {
        setUptimeData({
          labels: ['Uptime'],
          datasets: [
            {
              label: 'Uptime Percentage',
              data: [0],
              backgroundColor: 'rgba(75, 192, 192, 0.5)',
            },
          ],
        });
      }

      const downtimeHistory = downtimeRes.data;
      if (downtimeHistory && Array.isArray(downtimeHistory) && downtimeHistory.length > 0) {
        setDowntimeData({
          labels: downtimeHistory.map((item) => new Date(item.timestamp).toLocaleString()),
          datasets: [
            {
              label: 'Downtime Incidents',
              data: downtimeHistory.map(() => 1),
              backgroundColor: 'rgba(255, 99, 132, 0.5)',
            },
          ],
        });
      } else {
        setDowntimeData({
          labels: [],
          datasets: [
            {
              label: 'Downtime Incidents',
              data: [],
              backgroundColor: 'rgba(255, 99, 132, 0.5)',
            },
          ],
        });
      }
    } catch (err) {
      console.error('Error fetching analytics data:', err);
      setError(`Failed to fetch analytics data: ${err.response?.data?.message || err.message}`);

      if (import.meta.env.DEV) {
        generateMockData();
      } else {
        setResponseTimeData({
          labels: [],
          datasets: [
            {
              label: 'Response Time (ms)',
              data: [],
              borderColor: 'rgb(75, 192, 192)',
              tension: 0.1,
            },
          ],
        });

        setUptimeData({
          labels: ['Uptime'],
          datasets: [
            {
              label: 'Uptime Percentage',
              data: [0],
              backgroundColor: 'rgba(75, 192, 192, 0.5)',
            },
          ],
        });

        setDowntimeData({
          labels: [],
          datasets: [
            {
              label: 'Downtime Incidents',
              data: [],
              backgroundColor: 'rgba(255, 99, 132, 0.5)',
            },
          ],
        });
      }
    }
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        mode: 'index',
        intersect: false,
      },
    },
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-10 w-10 animate-spin text-sky-400" />
      </div>
    );
  }

  const getTimePeriodLabel = () => {
    switch (timePeriod) {
      case 1:
        return 'Last Hour';
      case 24:
        return 'Last 24 Hours';
      case 168:
        return 'Last Week';
      case 720:
        return 'Last Month';
      default:
        return `Last ${timePeriod} Hours`;
    }
  };

  const getSelectedWebsiteName = () => {
    const website = websites.find((w) => w._id === selectedWebsite);
    return website ? website.name : 'Select a website';
  };

  const selectClass =
    'rounded-lg border border-zinc-600 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500';

  return (
    <div className="min-h-screen bg-zinc-950 pb-10 pt-4 text-zinc-100">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 md:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <h1 className="text-2xl font-medium text-zinc-50 md:text-3xl">Analytics Dashboard</h1>

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <label className="flex flex-col gap-1 text-xs text-zinc-400 sm:min-w-[200px]">
              <span className="sr-only sm:not-sr-only sm:text-zinc-400">Website</span>
              <select
                className={selectClass}
                value={selectedWebsite}
                disabled={useMockData}
                onChange={(e) => setSelectedWebsite(e.target.value)}
                aria-label="Website"
              >
                {websites.map((website) => (
                  <option key={website._id} value={website._id}>
                    {website.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs text-zinc-400 sm:min-w-[150px]">
              <span className="sr-only sm:not-sr-only sm:text-zinc-400">Time Period</span>
              <select
                className={selectClass}
                value={timePeriod}
                disabled={useMockData}
                onChange={(e) => setTimePeriod(Number(e.target.value))}
                aria-label="Time period"
              >
                <option value={1}>Last Hour</option>
                <option value={24}>Last 24 Hours</option>
                <option value={168}>Last Week</option>
                <option value={720}>Last Month</option>
              </select>
            </label>

            <label className="flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-300">
              <input
                type="checkbox"
                checked={useMockData}
                onChange={(e) => setUseMockData(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-600 text-sky-500 focus:ring-sky-500"
              />
              Use Demo Data
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-teal-500/30 bg-teal-500/10 px-4 py-3">
          <h2 className="text-lg font-normal text-zinc-100">{getSelectedWebsiteName()}</h2>
          <span className="rounded-md bg-teal-500/20 px-2 py-1 text-sm">{getTimePeriodLabel()}</span>
          {uptimeData && uptimeData.datasets[0].data[0] > 0 && (
            <span className="ml-auto rounded-md bg-teal-500/20 px-2 py-1 text-sm font-medium">
              Uptime: {uptimeData.datasets[0].data[0].toFixed(2)}%
            </span>
          )}
        </div>

        {error && (
          <div
            className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-red-200"
            role="alert"
          >
            {error}
          </div>
        )}

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h3 className="mb-4 text-lg font-medium">Response Time Trend</h3>
          <div className="h-[350px] pt-1">
            {responseTimeData && responseTimeData.labels && responseTimeData.labels.length > 0 ? (
              <Line
                data={responseTimeData}
                options={{
                  ...chartOptions,
                  scales: {
                    x: {
                      grid: { color: 'rgba(255, 255, 255, 0.1)' },
                      ticks: { color: '#aaa' },
                    },
                    y: {
                      beginAtZero: true,
                      grid: { color: 'rgba(255, 255, 255, 0.1)' },
                      ticks: { color: '#aaa' },
                      title: {
                        display: true,
                        text: 'Response Time (ms)',
                        color: '#aaa',
                      },
                    },
                  },
                }}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-zinc-500">
                No response time data available for this period.
              </div>
            )}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h3 className="mb-4 text-lg font-medium">Uptime Percentage</h3>
            <div className="h-[300px] w-full max-w-[475px] pt-1">
              {uptimeData && uptimeData.datasets[0].data.length > 0 ? (
                <Bar
                  data={uptimeData}
                  options={{
                    ...chartOptions,
                    scales: {
                      x: {
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        ticks: { color: '#aaa' },
                      },
                      y: {
                        beginAtZero: true,
                        max: 100,
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        ticks: { color: '#aaa' },
                        title: {
                          display: true,
                          text: 'Percentage',
                          color: '#aaa',
                        },
                      },
                    },
                  }}
                />
              ) : (
                <div className="flex h-full items-center justify-center text-zinc-500">
                  No uptime data available for this period.
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h3 className="mb-4 text-lg font-medium">Downtime Incidents</h3>
            <div className="h-[300px] w-full pt-1">
              {downtimeData && downtimeData.labels && downtimeData.labels.length > 0 ? (
                <Bar
                  data={downtimeData}
                  options={{
                    ...chartOptions,
                    scales: {
                      x: {
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        ticks: { color: '#aaa' },
                      },
                      y: {
                        beginAtZero: true,
                        grid: { color: 'rgba(255, 255, 255, 0.1)' },
                        ticks: { color: '#aaa' },
                        title: {
                          display: true,
                          text: 'Number of Incidents',
                          color: '#aaa',
                        },
                      },
                    },
                  }}
                />
              ) : (
                <div className="flex h-full items-center justify-center text-zinc-500">
                  No downtime incidents recorded for this period.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
