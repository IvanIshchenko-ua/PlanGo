import { useState } from 'react';
import { api } from '../lib/api';

interface Place {
  name: string;
  description: string;
  estimatedCost: number;
  duration: string;
  category: string;
}

interface DayPlan {
  day: number;
  date: string;
  places: Place[];
  totalEstimatedCost: number;
}

interface TripPlan {
  destination: string;
  days: DayPlan[];
  totalBudget: number;
  summary: string;
}

interface AIPlannerModalProps {
  eventId?: string;
  onApply?: () => void;
  onClose: () => void;
}

export function AIPlannerModal({ eventId, onApply, onClose }: AIPlannerModalProps) {
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [budget, setBudget] = useState('');
  const [interests, setInterests] = useState('');
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<TripPlan | null>(null);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!destination || !startDate || !endDate) {
      setError('Заповніть всі обов\'язкові поля');
      return;
    }

    setLoading(true);
    setError('');
    setPlan(null);

    try {
      const response = await api.ai.generatePlan({
        destination,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        budget: budget ? parseFloat(budget) : undefined,
        interests: interests ? interests.split(',').map(i => i.trim()) : undefined
      });
      setPlan(response);
    } catch (err: any) {
      setError(err.message || 'Не вдалося згенерувати план');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!plan || !eventId) return;
    setLoading(true);
    setError('');

    try {
      await api.ai.applyPlan(eventId, plan);
      onApply?.();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Не вдалося застосувати план');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🤖 AI Планувальник подорожей</h2>
          <button onClick={onClose} className="close-button">×</button>
        </div>

        <div className="modal-body">
          {!plan ? (
            <div className="form-container">
              <div className="form-group">
                <label>Напрямок *</label>
                <input
                  type="text"
                  value={destination}
                  onChange={e => setDestination(e.target.value)}
                  placeholder="Париж, Франція"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Дата початку *</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={e => setStartDate(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Дата кінця *</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={e => setEndDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Бюджет (USD)</label>
                <input
                  type="number"
                  value={budget}
                  onChange={e => setBudget(e.target.value)}
                  placeholder="1000"
                />
              </div>

              <div className="form-group">
                <label>Інтереси (через кому)</label>
                <input
                  type="text"
                  value={interests}
                  onChange={e => setInterests(e.target.value)}
                  placeholder="культура, природа, їжа"
                />
              </div>

              {error && <div className="error-message">{error}</div>}

              <button
                onClick={handleGenerate}
                disabled={loading}
                className="button-primary"
              >
                {loading ? '⏳ Генерую план...' : '✨ Згенерувати план'}
              </button>
            </div>
          ) : (
            <div className="plan-results">
              <div className="plan-summary">
                <h3>{plan.destination}</h3>
                <p>{plan.summary}</p>
                <div className="budget-info">
                  <strong>Загальний бюджет:</strong> ${plan.totalBudget.toFixed(2)}
                </div>
              </div>

              <div className="days-list">
                {plan.days.map((day) => (
                  <div key={day.day} className="day-card">
                    <h4>День {day.day} — {new Date(day.date).toLocaleDateString('uk-UA')}</h4>
                    <div className="places-grid">
                      {day.places.map((place, idx) => (
                        <div key={idx} className="place-card">
                          <div className="place-header">
                            <h5>{place.name}</h5>
                            <span className="category-badge">{place.category}</span>
                          </div>
                          <p>{place.description}</p>
                          <div className="place-meta">
                            <span>⏱️ {place.duration}</span>
                            <span className="cost">${place.estimatedCost}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="day-total">
                      Разом на день: ${day.totalEstimatedCost.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>

              {error && <div className="error-message">{error}</div>}

              <div className="button-group">
                <button onClick={() => setPlan(null)} className="button-secondary">
                  ← Назад
                </button>
                {eventId && (
                  <button
                    onClick={handleApply}
                    disabled={loading}
                    className="button-primary"
                  >
                    {loading ? '⏳ Застосовую...' : '✅ Додати до події'}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
