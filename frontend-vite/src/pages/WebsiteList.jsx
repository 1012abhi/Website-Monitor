import React, { useState, useEffect } from 'react';
import {
  Plus,
  Eye,
  Trash2,
  Globe,
  Timer,
  Clock,
  Search,
  Loader2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import config from '../config';

const ROWS_PER_PAGE_OPTIONS = [5, 10, 25, 50];

const WebsiteList = () => {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(false);
  const [isCompactTable, setIsCompactTable] = useState(false);

  const [websites, setWebsites] = useState([]);
  const [filteredWebsites, setFilteredWebsites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [newWebsite, setNewWebsite] = useState({
    name: '',
    url: '',
    checkInterval: 5,
  });
  const [addError, setAddError] = useState('');
  const [addLoading, setAddLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    const mqMobile = window.matchMedia('(max-width: 639px)');
    const mqCompact = window.matchMedia('(max-width: 767px)');
    const onChange = () => {
      setIsMobile(mqMobile.matches);
      setIsCompactTable(mqCompact.matches);
    };
    onChange();
    mqMobile.addEventListener('change', onChange);
    mqCompact.addEventListener('change', onChange);
    return () => {
      mqMobile.removeEventListener('change', onChange);
      mqCompact.removeEventListener('change', onChange);
    };
  }, []);

  useEffect(() => {
    fetchWebsites();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredWebsites(websites);
    } else {
      const lowercaseSearch = searchTerm.toLowerCase();
      setFilteredWebsites(
        websites.filter(
          (website) =>
            website.name.toLowerCase().includes(lowercaseSearch) ||
            website.url.toLowerCase().includes(lowercaseSearch) ||
            website.status?.toLowerCase().includes(lowercaseSearch)
        )
      );
    }
    setPage(0);
  }, [searchTerm, websites]);

  const fetchWebsites = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${config.API_URL}/websites`);
      setWebsites(response.data);
      setFilteredWebsites(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching websites:', err);
      setError('Failed to fetch websites: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleAddWebsite = async () => {
    if (!newWebsite.name.trim()) {
      setAddError('Name is required');
      return;
    }

    if (!newWebsite.url.trim()) {
      setAddError('URL is required');
      return;
    }

    try {
      setAddLoading(true);
      setAddError('');

      await axios.post(`${config.API_URL}/websites`, newWebsite);

      setNewWebsite({
        name: '',
        url: '',
        checkInterval: 5,
      });
      setOpenAddDialog(false);

      fetchWebsites();
    } catch (err) {
      console.error('Error adding website:', err);
      setAddError('Failed to add website: ' + (err.response?.data?.message || err.message));
    } finally {
      setAddLoading(false);
    }
  };

  const handleDeleteWebsite = async (id, event) => {
    if (event) {
      event.stopPropagation();
    }

    if (window.confirm('Are you sure you want to delete this website?')) {
      try {
        await axios.delete(`${config.API_URL}/websites/${id}`);
        fetchWebsites();
      } catch (err) {
        console.error('Error deleting website:', err);
        setError('Failed to delete website: ' + (err.response?.data?.message || err.message));
      }
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewWebsite({
      ...newWebsite,
      [name]: name === 'checkInterval' ? parseInt(value, 10) || 5 : value,
    });
  };

  const handleViewClick = (website, event) => {
    if (event) {
      event.stopPropagation();
    }

    if (!website._id) {
      console.error('Invalid website ID:', website);
      setError('Cannot view website: Invalid ID');
      return;
    }

    navigate(`/websites/${website._id}#performance`);
  };

  const getStatusStyle = (status) => {
    if (status === 'up') return 'bg-emerald-500/20 text-emerald-400';
    if (status === 'down') return 'bg-red-500/20 text-red-400';
    return 'bg-amber-500/20 text-amber-400';
  };

  const getStatusLabel = (status) => {
    if (status === 'up') return 'UP';
    if (status === 'down') return 'Down';
    return 'UNKNOWN';
  };

  const totalPages = Math.max(1, Math.ceil(filteredWebsites.length / rowsPerPage));
  const pageSlice = filteredWebsites.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const inputClass =
    'mt-1 block w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-100 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500';

  const renderMobileView = () => (
    <div className="grid grid-cols-1 gap-3">
      {filteredWebsites.map((website) => (
        <div
          key={website._id}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handleViewClick(website);
          }}
          className="cursor-pointer rounded-xl border border-zinc-800 bg-zinc-900/80 p-4 transition hover:-translate-y-0.5 hover:border-zinc-700 hover:shadow-md"
          onClick={() => handleViewClick(website)}
        >
          <div className="mb-2 flex items-start justify-between gap-2">
            <h3 className="text-base font-medium text-zinc-100">{website.name}</h3>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[0.7rem] font-bold ${getStatusStyle(website.status)}`}
            >
              {getStatusLabel(website.status)}
            </span>
          </div>
          <p className="truncate text-sm text-zinc-400">{website.url}</p>
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-zinc-500">
            <span className="flex items-center gap-1">
              <Timer className="h-3.5 w-3.5" />
              {website.checkInterval || 5} mins
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {website.lastChecked
                ? new Date(website.lastChecked).toLocaleString()
                : 'Not checked'}
            </span>
          </div>
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              className="rounded-lg p-2 text-red-400 hover:bg-red-500/10"
              aria-label="Delete"
              onClick={(e) => handleDeleteWebsite(website._id, e)}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-medium text-zinc-50 sm:text-2xl md:text-3xl">Websites</h1>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative sm:w-52">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="search"
              placeholder="Search websites..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 py-2 pl-9 pr-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
            />
          </div>
          <button
            type="button"
            onClick={() => setOpenAddDialog(true)}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-sky-400 sm:h-10"
          >
            <Plus className="h-4 w-4" />
            Add Website
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-red-200" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-10 w-10 animate-spin text-sky-400" />
        </div>
      ) : filteredWebsites.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900/50 px-6 py-12 text-center sm:py-16">
          <Globe className="h-14 w-14 text-zinc-600 opacity-50" />
          {websites.length === 0 ? (
            <>
              <h2 className="text-lg font-medium text-zinc-100">No websites found</h2>
              <p className="text-sm text-zinc-500">Add your first website to start monitoring</p>
              <button
                type="button"
                onClick={() => setOpenAddDialog(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-sky-400"
              >
                <Plus className="h-4 w-4" />
                Add Website
              </button>
            </>
          ) : (
            <>
              <h2 className="text-lg font-medium text-zinc-100">No matching websites</h2>
              <p className="text-sm text-zinc-500">Try different search terms</p>
            </>
          )}
        </div>
      ) : isMobile ? (
        renderMobileView()
      ) : (
        <div className="flex min-h-[400px] flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/50">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-zinc-800 text-left text-sm">
              <thead className="bg-zinc-900/90">
                <tr>
                  <th className="px-4 py-3 font-medium text-zinc-400">Name</th>
                  <th className="px-4 py-3 font-medium text-zinc-400">URL</th>
                  <th className="px-4 py-3 font-medium text-zinc-400">Status</th>
                  <th className="px-4 py-3 font-medium text-zinc-400">Interval</th>
                  <th className="px-4 py-3 font-medium text-zinc-400">Last Checked</th>
                  <th className="px-4 py-3 font-medium text-zinc-400">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800">
                {pageSlice.map((website) => {
                  const interval = website.checkInterval || 5;
                  return (
                    <tr
                      key={website._id}
                      className="cursor-pointer hover:bg-zinc-800/40"
                      onClick={() => handleViewClick(website)}
                    >
                      <td className={`px-4 py-3 font-medium text-zinc-100 ${isCompactTable ? 'text-xs' : ''}`}>
                        <span className="line-clamp-1">{website.name}</span>
                      </td>
                      <td className={`max-w-[220px] px-4 py-3 text-zinc-400 ${isCompactTable ? 'text-xs' : ''}`}>
                        <span className="line-clamp-1">{website.url}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-2 py-0.5 text-[0.7rem] font-bold ${getStatusStyle(website.status)}`}
                        >
                          {getStatusLabel(website.status)}
                        </span>
                      </td>
                      <td className={`px-4 py-3 text-zinc-300 ${isCompactTable ? 'text-xs' : ''}`}>
                        {interval} min{interval !== 1 ? 's' : ''}
                      </td>
                      <td className={`px-4 py-3 text-zinc-400 ${isCompactTable ? 'text-xs' : ''}`}>
                        {website.lastChecked
                          ? new Date(website.lastChecked).toLocaleString()
                          : 'Not checked'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            title="View Details"
                            className="rounded-lg p-2 text-sky-400 hover:bg-zinc-800"
                            onClick={(e) => handleViewClick(website, e)}
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            title="Delete"
                            className="rounded-lg p-2 text-red-400 hover:bg-zinc-800"
                            onClick={(e) => handleDeleteWebsite(website._id, e)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col items-stretch justify-between gap-3 border-t border-zinc-800 px-4 py-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-sm text-zinc-400">
              <span>Rows per page</span>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setPage(0);
                }}
                className="rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1 text-zinc-100"
              >
                {ROWS_PER_PAGE_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <span className="ml-2">
                {filteredWebsites.length === 0
                  ? '0–0'
                  : `${page * rowsPerPage + 1}–${Math.min(
                      (page + 1) * rowsPerPage,
                      filteredWebsites.length
                    )}`}{' '}
                of {filteredWebsites.length}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="rounded-lg border border-zinc-700 px-3 py-1.5 text-sm text-zinc-200 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-sm text-zinc-500">
                Page {page + 1} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                className="rounded-lg border border-zinc-700 px-3 py-1.5 text-sm text-zinc-200 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {openAddDialog && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <button
            type="button"
            className="absolute inset-0 bg-black/70"
            aria-label="Close dialog"
            onClick={() => setOpenAddDialog(false)}
          />
          <div
            className={`relative z-10 flex max-h-[90vh] w-full flex-col rounded-t-2xl border border-zinc-800 bg-zinc-900 shadow-xl sm:max-h-[85vh] sm:max-w-md sm:rounded-2xl ${
              isMobile ? 'max-h-screen rounded-b-none' : ''
            }`}
          >
            <div className="border-b border-zinc-800 px-4 py-4 sm:py-3">
              <h2 className="text-lg font-semibold text-zinc-100">Add New Website</h2>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4">
              {addError && (
                <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                  {addError}
                </div>
              )}
              <label className="mb-4 block">
                <span className="text-sm text-zinc-400">Website Name</span>
                <input
                  name="name"
                  value={newWebsite.name}
                  onChange={handleInputChange}
                  className={inputClass}
                  placeholder="e.g. My Company Website"
                  autoFocus
                />
              </label>
              <label className="mb-4 block">
                <span className="text-sm text-zinc-400">Website URL</span>
                <input
                  name="url"
                  type="url"
                  value={newWebsite.url}
                  onChange={handleInputChange}
                  className={inputClass}
                  placeholder="https://example.com"
                />
                <span className="mt-1 block text-xs text-zinc-500">
                  Include http:// or https:// for best results
                </span>
              </label>
              <label className="mb-2 block">
                <span className="text-sm text-zinc-400">Check Interval (minutes)</span>
                <input
                  name="checkInterval"
                  type="number"
                  min={1}
                  max={60}
                  value={newWebsite.checkInterval}
                  onChange={handleInputChange}
                  className={inputClass}
                />
                <span className="mt-1 block text-xs text-zinc-500">
                  How often to check this website (1-60 minutes)
                </span>
              </label>
            </div>
            <div className="flex justify-end gap-2 border-t border-zinc-800 px-4 py-4">
              <button
                type="button"
                onClick={() => setOpenAddDialog(false)}
                className="rounded-lg px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddWebsite}
                disabled={addLoading}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-sky-400 disabled:opacity-60"
              >
                {addLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Adding…
                  </>
                ) : (
                  'Add Website'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WebsiteList;
