import React from 'react';
import { Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { EventsListPage } from './pages/EventsListPage';
import { MyRsvpsPage } from './pages/MyRsvpsPage';
import { EventDetailsPage } from './pages/EventDetailsPage';
import { NearbyEventsPage } from './pages/NearbyEventsPage';
import { CreateEventPage } from './pages/CreateEventPage';
import { useAuth } from './hooks/useAuth';

const NavBar: React.FC = () => {
  const { isAuthenticated, logout } = useAuth();
  const location = useLocation();

  const linkClass = (path: string) =>
    `px-3 py-1.5 text-sm rounded-full transition ${
      location.pathname.startsWith(path)
        ? 'bg-white/90 text-slate-900'
        : 'text-slate-200 hover:bg-white/10'
    }`;

  return (
    <header className="border-b border-white/10 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-primary-500 text-white font-semibold shadow-lg shadow-primary-500/40">
            EP
          </span>
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight text-white">
              Event Platform
            </span>
            <span className="text-xs text-slate-400">
              Discover · RSVP · Track
            </span>
          </div>
        </Link>
        <nav className="flex items-center gap-2 text-sm">
          <Link to="/events" className={linkClass('/events')}>
            Events
          </Link>
          <Link to="/events/nearby" className={linkClass('/events/nearby')}>
            Nearby
          </Link>
          {isAuthenticated && (
            <Link to="/my" className={linkClass('/my')}>
              My events
            </Link>
          )}
          {isAuthenticated && (
            <Link to="/events/create" className={linkClass('/events/create')}>
              Create
            </Link>
          )}
          {isAuthenticated ? (
            <button
              onClick={logout}
              className="ml-2 px-3 py-1.5 text-sm rounded-full border border-white/20 text-slate-200 hover:bg-white/10 transition"
            >
              Logout
            </button>
          ) : (
            <>
              <Link to="/login" className={linkClass('/login')}>
                Login
              </Link>
              <Link to="/register" className={linkClass('/register')}>
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      <NavBar />
      <main className="flex-1">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <Routes>
            <Route path="/" element={<Navigate to="/events" />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/events" element={<EventsListPage />} />
            <Route path="/my" element={<MyRsvpsPage />} />
            <Route path="/events/create" element={<CreateEventPage />} />
            <Route path="/events/nearby" element={<NearbyEventsPage />} />
            <Route path="/events/trending" element={<EventsListPage />} /> {/* optional redirect */}
            <Route path="/events/:id" element={<EventDetailsPage />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}