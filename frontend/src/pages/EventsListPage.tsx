import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

interface Event {
  _id: string;
  title: string;
  description: string;
  date: string;
  category: string;
}

interface MyRsvpGroups {
  going: Event[];
  interested: Event[];
  'not-going': Event[];
}

export const EventsListPage: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [trending, setTrending] = useState<any[]>([]);
  const [myRsvps, setMyRsvps] = useState<MyRsvpGroups | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'mine'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [eventsRes, trendingRes] = await Promise.all([
          api.get('/events'),
          api.get('/event/trendings'),
        ]);
        setEvents(eventsRes.data.data);
        setTrending(trendingRes.data.data);

        const token = localStorage.getItem('access_token');
        if (token) {
          try {
            const myRes = await api.get('/rsvp/my');
            setMyRsvps(myRes.data.data);
          } catch (err) {
            console.error(err);
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-slate-300">
        Loading events...
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-white">All events</h2>
          <span className="text-xs text-slate-400">
            {events.length} event{events.length !== 1 ? 's' : ''}
          </span>
        </div>
        {events.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/40 px-4 py-8 text-center text-sm text-slate-400">
            No events yet. Once you create events from the backend, they will appear here.
          </div>
        )}
        <div className="space-y-3">
          {events.map((ev) => (
            <Link
              key={ev._id}
              to={`/events/${ev._id}`}
              className="block rounded-xl border border-white/5 bg-slate-900/70 p-4 shadow-md shadow-black/30 transition hover:border-primary-500/60 hover:bg-slate-900/90"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-white">{ev.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                    {ev.description}
                  </p>
                </div>
                <span className="inline-flex items-center rounded-full bg-primary-500/10 px-2 py-0.5 text-[11px] font-medium text-primary-300 ring-1 ring-primary-500/30">
                  {ev.category}
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-400">
                {new Date(ev.date).toLocaleString()}
              </p>
            </Link>
          ))}
        </div>
      </section>
      <aside className="space-y-3">
        <h2 className="text-sm font-semibold text-white">Trending (last 7 days)</h2>
        <div className="space-y-3">
          {trending.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/40 px-4 py-6 text-center text-xs text-slate-400">
              Trending events will appear here as RSVPs come in.
            </div>
          )}
          {trending.map((item) => (
            <Link
              key={item.event._id}
              to={`/events/${item.event._id}`}
              className="block rounded-xl border border-white/5 bg-slate-900/80 p-3 text-xs shadow-md shadow-black/30 transition hover:border-primary-500/60 hover:bg-slate-900"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-medium text-slate-50 line-clamp-1">
                    {item.event.title}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {new Date(item.event.date).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-medium text-primary-300">
                    RSVPs: {item.rsvp_count}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </aside>
    </div>
  );
};