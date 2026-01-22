import React, { useEffect, useState } from 'react';
import { Calendar, dateFnsLocalizer, View } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { uk } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { api } from '../lib/api';

const locales = { uk };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales
});

interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  resource?: any;
}

export function CalendarView() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<View>('month');

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const data = await api.events.list();
      const calendarEvents = data.map((event: any) => ({
        id: event.id,
        title: event.title,
        start: new Date(event.startDate),
        end: event.endDate ? new Date(event.endDate) : new Date(event.startDate),
        resource: event
      }));
      setEvents(calendarEvents);
    } catch (err) {
      console.error('Failed to load events', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Завантаження календаря...</div>;

  return (
    <div className="calendar-container">
      <Calendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        style={{ height: 600 }}
        view={view}
        onView={setView}
        views={['month', 'week', 'day', 'agenda']}
        messages={{
          next: 'Наступний',
          previous: 'Попередній',
          today: 'Сьогодні',
          month: 'Місяць',
          week: 'Тиждень',
          day: 'День',
          agenda: 'Список',
          date: 'Дата',
          time: 'Час',
          event: 'Подія',
          noEventsInRange: 'Немає подій у цьому періоді'
        }}
        onSelectEvent={(event) => {
          // Future: open event details
          console.log('Selected event:', event);
        }}
      />
    </div>
  );
}
