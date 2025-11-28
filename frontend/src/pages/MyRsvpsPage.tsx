import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../hooks/useAuth';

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

type TabKey = 'going' | 'interested' | 'not-going';

export const MyRsvpsPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [groups, setGroups] = useState<MyRsvpGroups | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('going');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!isAuthenticated) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await api.get('/rsvp/my');
        setGroups(res.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center py-16 text-slate-300">
        Please login to see your RSVPs.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-slate-300">
        Loading your RSVPs...
      </div>
    );
  }

  const currentList = groups ? groups[activeTab] : [];

  const tabs: { key: TabKey; label: string; badgeColor: string }[] = [
    { key: 'going', label: "I'm going", badgeColor: 'bg-green-500/10 text-green-300' },
    { key: 'interested', label: 'Interested', badgeColor: 'bg-amber-500/10 text-amber-300' },
    { key: 'not-going', label: 'Not going', badgeColor: 'bg-rose-500/10 text-rose-300' },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-white">My events</h1>
        <p className="text-sm text-slate-400">
          Events where you have responded as going, interested, or not going.
        </p>
      </div>

      <div className="inline-flex rounded-full border border-white/10 bg-slate-900/80 p-1 text-xs">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 py-1.5 rounded-full transition ${
              activeTab === tab.key
                ? 'bg-white text-slate-900'
                : 'text-slate-300 hover:bg-white/10'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {currentList.length === 0 && (
        <div className="mt-4 rounded-xl border border-dashed border-slate-700 bg-slate-900/40 px-4 py-8 text-center text-sm text-slate-400">
          No events in this category yet.
        </div>
      )}

      <div className="mt-4 space-y-3">
        {currentList.map((ev) => (
          <Link
            key={ev._id}
            to={`/events/${ev._id}`}
            className="block rounded-xl border border-white/5 bg-slate-900/70 p-4 text-sm shadow-md shadow-black/30 transition hover:border-primary-500/60 hover:bg-slate-900"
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
            <p className="mt-2 text-[11px] text-slate-400">
              {new Date(ev.date).toLocaleString()}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
};