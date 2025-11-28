import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../hooks/useAuth';

export const CreateEventPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [form, setForm] = useState({
    title: '',
    description: '',
    date: '',
    category: '',
    location_lat: '',
    location_lng: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isAuthenticated) {
    // simple guard; you could also redirect with useEffect
    return (
      <div className="flex items-center justify-center py-16 text-slate-300">
        You must be logged in to create an event.
      </div>
    );
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        date: new Date(form.date).toISOString(),
        category: form.category,
        location_lat: Number(form.location_lat),
        location_lng: Number(form.location_lng),
      };
      await api.post('/events', payload);
      navigate('/events');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create event');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex justify-center">
      <div className="w-full max-w-2xl rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-xl shadow-black/40">
        <h1 className="text-xl font-semibold text-white">Create new event</h1>
        <p className="mt-1 text-xs text-slate-400">
          Fill in the details for your event. Date/time should be in your local timezone.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2 space-y-1.5">
            <label className="text-sm text-slate-200">Title</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Meetup, conference, workshop..."
            />
          </div>
          <div className="md:col-span-2 space-y-1.5">
            <label className="text-sm text-slate-200">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              className="w-full rounded-lg border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Short description of the event..."
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm text-slate-200">Date & time</label>
            <input
              type="datetime-local"
              name="date"
              value={form.date}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-slate-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm text-slate-200">Category</label>
            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Tech, Music, Sports..."
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm text-slate-200">Location latitude</label>
            <input
              name="location_lat"
              value={form.location_lat}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="23.0225"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm text-slate-200">Location longitude</label>
            <input
              name="location_lng"
              value={form.location_lng}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="72.5714"
            />
          </div>
          {error && (
            <div className="md:col-span-2 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200">
              {error}
            </div>
          )}
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center rounded-lg bg-primary-600 px-3 py-2 text-sm font-medium text-white shadow-lg shadow-primary-600/40 transition hover:bg-primary-500 disabled:opacity-60"
            >
              {loading ? 'Creating event...' : 'Create event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};