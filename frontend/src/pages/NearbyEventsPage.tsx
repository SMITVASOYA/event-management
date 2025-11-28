import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

interface Event {
  _id: string;
  title: string;
  description: string;
  date: string;
  category: string;
}

export const NearbyEventsPage: React.FC = () => {
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [radius, setRadius] = useState('10');
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.get('/events/nearby', {
        params: {
          location_lat: Number(lat),
          location_lng: Number(lng),
          radius_km: Number(radius),
        },
      });
      setEvents(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 shadow-xl shadow-black/40">
        <h2 className="text-lg font-semibold text-white">Search nearby events</h2>
        <p className="mt-1 text-xs text-slate-400">
          Enter your latitude and longitude to find events within a radius (in kilometers).
        </p>
        <form
          onSubmit={handleSearch}
          className="mt-4 flex flex-col gap-3 md:flex-row md:items-end"
        >
          <div className="flex-1 space-y-1.5">
            <label className="text-xs text-slate-300">Latitude</label>
            <input
              placeholder="23.0225"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              required
              className="w-full rounded-lg border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="flex-1 space-y-1.5">
            <label className="text-xs text-slate-300">Longitude</label>
            <input
              placeholder="72.5714"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              required
              className="w-full rounded-lg border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="w-full md:w-32 space-y-1.5">
            <label className="text-xs text-slate-300">Radius (km)</label>
            <input
              placeholder="10"
              value={radius}
              onChange={(e) => setRadius(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="mt-1 inline-flex w-full items-center justify-center rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-primary-600/40 transition hover:bg-primary-500 disabled:opacity-60 md:mt-0 md:w-auto"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-white">Results</h3>
        {events.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/40 px-4 py-6 text-center text-xs text-slate-400">
            No events found yet. Try adjusting the coordinates or radius.
          </div>
        )}
        <div className="grid gap-3 md:grid-cols-2">
          {events.map((ev) => (
            <Link
              key={ev._id}
              to={`/events/${ev._id}`}
              className="rounded-xl border border-white/5 bg-slate-900/80 p-4 text-sm shadow-md shadow-black/30 transition hover:border-primary-500/60 hover:bg-slate-900"
            >
              <h4 className="font-semibold text-slate-50">{ev.title}</h4>
              <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                {ev.description}
              </p>
              <p className="mt-2 text-[11px] text-slate-500">
                {new Date(ev.date).toLocaleString()}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};