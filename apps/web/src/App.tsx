import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthForm } from './components/AuthForm';
import { EventsList } from './components/EventsList';
import { CalendarView } from './components/CalendarView';

function AppContent() {
  const { user, loading, logout } = useAuth();
  const [showAuth, setShowAuth] = useState(false);
  const [view, setView] = useState<'list' | 'calendar'>('list');

  if (loading) {
    return <div className="app-shell"><p>Завантаження...</p></div>;
  }

  if (!user) {
    return (
      <div className="app-shell">
        <header className="hero">
          <div>
            <p className="eyebrow">PlanGO</p>
            <h1>Плануйте події та подорожі без хаосу</h1>
            <p className="lede">
              Єдина панель для подій, маршрутів, бюджету і завдань. Почніть із чернетки
              подорожі чи події, додайте завдання та слідкуйте за прогресом.
            </p>
            <div className="actions">
              <button className="btn primary" onClick={() => setShowAuth(true)}>
                Почати
              </button>
            </div>
          </div>
          {showAuth ? (
            <AuthForm onSuccess={() => setShowAuth(false)} />
          ) : (
            <div className="card">
              <div className="card-title">Ближчі плани</div>
              <ul className="list">
                <li>
                  <div>
                    <p className="label">Відпустка</p>
                    <p className="muted">Марсель · 12-18 черв</p>
                  </div>
                  <span className="pill">4 завдання</span>
                </li>
                <li>
                  <div>
                    <p className="label">Корпоратив</p>
                    <p className="muted">Київ · 25 квіт</p>
                  </div>
                  <span className="pill">7 завдань</span>
                </li>
              </ul>
            </div>
          )}
        </header>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <nav className="navbar">
        <div className="nav-brand">PlanGO</div>
        <div className="nav-tabs">
          <button
            className={`nav-tab ${view === 'list' ? 'active' : ''}`}
            onClick={() => setView('list')}
          >
            📋 Список
          </button>
          <button
            className={`nav-tab ${view === 'calendar' ? 'active' : ''}`}
            onClick={() => setView('calendar')}
          >
            📅 Календар
          </button>
        </div>
        <div className="nav-actions">
          <span>Привіт, {user.name || user.email}</span>
          <button className="btn ghost" onClick={logout}>
            Вийти
          </button>
        </div>
      </nav>
      <main className="main-content">
        {view === 'list' ? <EventsList /> : <CalendarView />}
      </main>
    </div>
  );
}

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
