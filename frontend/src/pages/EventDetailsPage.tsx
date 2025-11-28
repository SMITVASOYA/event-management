import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import { io, Socket } from 'socket.io-client';

interface Event {
  _id: string;
  title: string;
  description: string;
  date: string;
  category: string;
}

interface Analytics {
  views: number;
  rsvp: { going: number; interested: number; 'not-going': number };
  weather: any;
}

type Status = 'going' | 'interested' | 'not-going';

let socket: Socket | null = null;

export const EventDetailsPage: React.FC = () => {
  const { id } = useParams();
  const [event, setEvent] = useState<Event | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!id) return;
      setLoading(true);
      try {
        const [eventRes, analyticsRes] = await Promise.all([
          api.get(`/events/${id}`),
          api.get(`/analytics/event/${id}`),
        ]);
        setEvent(eventRes.data.data);
        setAnalytics(analyticsRes.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  useEffect(() => {
    if (!id) return;
    const url = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000/api/socket';
    socket = io(url, { transports: ['websocket'] });
    socket.emit('joinEvent', { eventId: id });
    socket.on('rsvpUpdate', (payload: any) => {
      if (payload.eventId === id) {
        setAnalytics((prev) =>
          prev ? { ...prev, rsvp: payload.counts } : prev,
        );
      }
    });
    return () => {
      socket?.disconnect();
    };
  }, [id]);

  async function updateStatus(newStatus: Status) {
    if (!id) return;
    try {
      await api.post(`/events/${id}/rsvp`, { status: newStatus });
      setStatus(newStatus);
      const analyticsRes = await api.get(`/analytics/event/${id}`);
      setAnalytics(analyticsRes.data.data);
    } catch (e) {
      console.error(e);
    }
  }

  if (loading || !event) {
    return (
      <div className="flex items-center justify-center py-16 text-slate-300">
        Loading event...
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)]">
      <div className="space-y-4">
        <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-5 shadow-xl shadow-black/40">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-white">{event.title}</h2>
              <p className="mt-1 text-xs text-slate-400">{event.description}</p>
            </div>
            <span className="inline-flex items-center rounded-full bg-primary-500/10 px-2 py-0.5 text-[11px] font-medium text-primary-300 ring-1 ring-primary-500/30">
              {event.category}
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-400">
            <span className="font-medium text-slate-200">Date:</span>{' '}
            {new Date(event.date).toLocaleString()}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                status === 'going'
                  ? 'bg-green-500 text-white'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
              onClick={() => updateStatus('going')}
            >
              I'm going
            </button>
            <button
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                status === 'interested'
                  ? 'bg-amber-500 text-slate-900'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
              onClick={() => updateStatus('interested')}
            >
              Interested
            </button>
            <button
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                status === 'not-going'
                  ? 'bg-rose-500 text-white'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
              onClick={() => updateStatus('not-going')}
            >
              Not going
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {analytics && (
          <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-4 text-xs text-slate-200 shadow-xl shadow-black/40">
            <h3 className="mb-2 text-sm font-semibold text-white">Analytics</h3>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-slate-400">Total views</p>
                <p className="text-base font-semibold text-white">
                  {analytics.views}
                </p>
              </div>
              <div className="flex-1">
                <p className="text-[11px] text-slate-400">RSVPs</p>
                <div className="mt-1 grid grid-cols-3 gap-1 text-[11px]">
                  <div className="rounded-lg bg-green-500/10 px-2 py-1 text-center text-green-300">
                    Going
                    <div className="text-xs font-semibold">
                      {analytics.rsvp.going}
                    </div>
                  </div>
                  <div className="rounded-lg bg-amber-500/10 px-2 py-1 text-center text-amber-300">
                    Interested
                    <div className="text-xs font-semibold">
                      {analytics.rsvp.interested}
                    </div>
                  </div>
                  <div className="rounded-lg bg-rose-500/10 px-2 py-1 text-center text-rose-300">
                    Not going
                    <div className="text-xs font-semibold">
                      {analytics.rsvp['not-going']}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {analytics.weather && (
              <div className="mt-3 rounded-xl bg-slate-900/80 p-3">
                <p className="text-[11px] text-slate-400">Weather at location</p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {analytics.weather?.main?.temp}°C
                    </p>
                    <p className="text-[11px] capitalize text-slate-400">
                      {analytics.weather?.weather?.[0]?.description}
                    </p>
                  </div>
                  <div className="text-right text-[11px] text-slate-500">
                    <p>Humidity: {analytics.weather?.main?.humidity}%</p>
                    <p>Wind: {analytics.weather?.wind?.speed} m/s</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};