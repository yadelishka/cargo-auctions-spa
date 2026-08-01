import { Link, Outlet } from '@tanstack/react-router';
import { Toaster } from 'react-hot-toast';
import { DEFAULT_PAGE_SIZE } from '@/shared/config/env';

export function RootLayout() {
  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">
          <Link to="/" search={{ page: 1, page_size: DEFAULT_PAGE_SIZE }}>🚚 Грузовые аукционы</Link>
        </h1>
        <span className="muted">demo · MSW mocks</span>
      </header>
      <Outlet />
      <Toaster position="bottom-right" toastOptions={{ style: { background: '#1f232c', color: '#e6e8ec' } }} />
    </div>
  );
}
