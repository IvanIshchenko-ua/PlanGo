import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { EventDetails } from './EventDetails';
import { LocationPicker } from './LocationPicker';
import { AIPlannerModal } from './AIPlannerModal';

interface Event {
  id: string;
  title: string;
  type: string;
  startDate: string;
  endDate?: string;
  location?: string;
  tasks: any[];
  budgets?: any;
}

export function EventsList() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<string>('');
  const [showAIPlanner, setShowAIPlanner] = useState(false);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const data = await api.events.list();
      setEvents(data);
    } catch (err) {
      console.error('Failed to load events', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    try {
      await api.events.create({
        title: formData.get('title'),
        type: formData.get('type'),
        startDate: new Date(formData.get('startDate') as string).toISOString(),
        endDate: formData.get('endDate')
          ? new Date(formData.get('endDate') as string).toISOString()
          : undefined,
        location: selectedLocation || (formData.get('location') as string) || undefined
      });
      form.reset();
      setShowForm(false);
      setShowLocationPicker(false);
      setSelectedLocation('');
      loadEvents();
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <div>Завантаження...</div>;

  return (
    <div className="events-list">
      <div className="header">
        <h2>Мої події та подорожі</h2>
        <button className="btn primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Скасувати' : '+ Створити'}
        </button>
      </div>

      {showForm && (
        <form className="event-form" onSubmit={handleCreate}>
          <input name="title" placeholder="Назва" required />
          <select name="type" required>
            <option value="EVENT">Подія</option>
            <option value="TRIP">Подорож</option>
          </select>
          <input name="startDate" type="date" required />
          <input name="endDate" type="date" />
          <input
            name="location"
            placeholder="Локація (або виберіть на карті)"
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
          />
          <button
            type="button"
            className="btn-small ghost"
            onClick={() => setShowLocationPicker(!showLocationPicker)}
          >
            {showLocationPicker ? 'Сховати карту' : '🗺️ Вибрати на карті'}
          </button>
          {showLocationPicker && (
            <div style={{ gridColumn: 'span 2' }}>
              <LocationPicker
                onLocationSelect={(loc) => setSelectedLocation(loc.address)}
              />
            </div>
          )}
          <button type="button" className="btn-ai" onClick={() => setShowAIPlanner(true)}>
            🤖 AI Планувальник
          </button>
          <button type="submit" className="btn primary">
            Створити
          </button>
        </form>
      )}

      <div className="events-grid">
        {events.length === 0 && <p>Немає подій. Створіть першу!</p>}
        {events.map((event) => (
          <div
            key={event.id}
            className="event-card"
            onClick={() => setSelectedEventId(event.id)}
          >
            <div className="card-header">
              <h3>{event.title}</h3>
              <span className="badge">{event.type === 'TRIP' ? 'Подорож' : 'Подія'}</span>
            </div>
            <p className="muted">
              {new Date(event.startDate).toLocaleDateString('uk-UA')}
              {event.endDate && ` – ${new Date(event.endDate).toLocaleDateString('uk-UA')}`}
            </p>
            {event.location && <p className="muted">📍 {event.location}</p>}
            <div className="meta">
              <span className="pill">{event.tasks?.length || 0} завдань</span>
              {event.budgets && <span className="pill">💰 Бюджет</span>}
            </div>
          </div>
        ))}
      </div>

      {selectedEventId && (
        <EventDetails
          eventId={selectedEventId}
          onClose={() => {
            setSelectedEventId(null);
            loadEvents();
          }}
        />
      )}

      {showAIPlanner && (
        <AIPlannerModal
          onApply={() => {
            setShowAIPlanner(false);
            loadEvents();
          }}
          onClose={() => setShowAIPlanner(false)}
        />
      )}
    </div>
  );
}
