import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';

interface Event {
  id: string;
  title: string;
  type: string;
  startDate: string;
  endDate?: string;
  location?: string;
  tasks: Task[];
  budgets?: Budget;
  expenses: Expense[];
}

interface Task {
  id: string;
  title: string;
  status: string;
  dueDate?: string;
}

interface Budget {
  id: string;
  planned: number;
  currency: string;
}

interface Expense {
  id: string;
  label: string;
  amount: number;
  category?: string;
  createdAt: string;
}

interface EventDetailsProps {
  eventId: string;
  onClose: () => void;
}

export function EventDetails({ eventId, onClose }: EventDetailsProps) {
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [showExpenseForm, setShowExpenseForm] = useState(false);

  useEffect(() => {
    loadEvent();
  }, [eventId]);

  const loadEvent = async () => {
    try {
      const data = await api.events.get(eventId);
      setEvent(data);
    } catch (err) {
      console.error('Failed to load event', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    try {
      await api.tasks.create(eventId, {
        title: formData.get('title'),
        dueDate: formData.get('dueDate')
          ? new Date(formData.get('dueDate') as string).toISOString()
          : undefined
      });
      form.reset();
      setShowTaskForm(false);
      loadEvent();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleSetBudget = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    try {
      await api.budgets.set(eventId, {
        planned: parseFloat(formData.get('planned') as string),
        currency: (formData.get('currency') as string) || 'USD'
      });
      form.reset();
      setShowBudgetForm(false);
      loadEvent();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddExpense = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    try {
      await api.budgets.addExpense(eventId, {
        label: formData.get('label') as string,
        amount: parseFloat(formData.get('amount') as string),
        category: (formData.get('category') as string) || undefined
      });
      form.reset();
      setShowExpenseForm(false);
      loadEvent();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleToggleTaskStatus = async (taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'done' ? 'pending' : 'done';
    try {
      await api.tasks.update(taskId, { status: newStatus });
      loadEvent();
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <div className="modal-overlay"><div className="modal">Завантаження...</div></div>;
  if (!event) return <div className="modal-overlay"><div className="modal">Подія не знайдена</div></div>;

  const totalExpenses = event.expenses?.reduce((sum, exp) => sum + exp.amount, 0) || 0;
  const budgetRemaining = event.budgets ? event.budgets.planned - totalExpenses : 0;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{event.title}</h2>
            <p className="muted">
              {new Date(event.startDate).toLocaleDateString('uk-UA')}
              {event.endDate && ` – ${new Date(event.endDate).toLocaleDateString('uk-UA')}`}
            </p>
            {event.location && <p className="muted">📍 {event.location}</p>}
          </div>
          <button className="btn-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {/* Tasks Section */}
          <section className="section">
            <div className="section-header">
              <h3>Завдання ({event.tasks?.length || 0})</h3>
              <button className="btn-small primary" onClick={() => setShowTaskForm(!showTaskForm)}>
                + Додати
              </button>
            </div>

            {showTaskForm && (
              <form className="inline-form" onSubmit={handleCreateTask}>
                <input name="title" placeholder="Назва завдання" required />
                <input name="dueDate" type="date" />
                <button type="submit" className="btn-small primary">Створити</button>
                <button type="button" className="btn-small ghost" onClick={() => setShowTaskForm(false)}>
                  Скасувати
                </button>
              </form>
            )}

            <div className="task-list">
              {event.tasks?.length === 0 && <p className="muted">Немає завдань</p>}
              {event.tasks?.map((task) => (
                <div key={task.id} className="task-item">
                  <input
                    type="checkbox"
                    checked={task.status === 'done'}
                    onChange={() => handleToggleTaskStatus(task.id, task.status)}
                  />
                  <div className="task-content">
                    <p className={task.status === 'done' ? 'task-done' : ''}>{task.title}</p>
                    {task.dueDate && (
                      <p className="muted small">
                        До: {new Date(task.dueDate).toLocaleDateString('uk-UA')}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Budget Section */}
          <section className="section">
            <div className="section-header">
              <h3>Бюджет</h3>
              {!event.budgets && (
                <button className="btn-small primary" onClick={() => setShowBudgetForm(!showBudgetForm)}>
                  Встановити
                </button>
              )}
            </div>

            {showBudgetForm && (
              <form className="inline-form" onSubmit={handleSetBudget}>
                <input name="planned" type="number" step="0.01" placeholder="Сума" required />
                <input name="currency" placeholder="Валюта (USD)" defaultValue="USD" />
                <button type="submit" className="btn-small primary">Зберегти</button>
                <button type="button" className="btn-small ghost" onClick={() => setShowBudgetForm(false)}>
                  Скасувати
                </button>
              </form>
            )}

            {event.budgets && (
              <div className="budget-overview">
                <div className="budget-stat">
                  <span className="label">Заплановано:</span>
                  <span className="value">
                    {event.budgets.planned.toFixed(2)} {event.budgets.currency}
                  </span>
                </div>
                <div className="budget-stat">
                  <span className="label">Витрачено:</span>
                  <span className="value warn">
                    {totalExpenses.toFixed(2)} {event.budgets.currency}
                  </span>
                </div>
                <div className="budget-stat">
                  <span className="label">Залишок:</span>
                  <span className={`value ${budgetRemaining < 0 ? 'error' : 'success'}`}>
                    {budgetRemaining.toFixed(2)} {event.budgets.currency}
                  </span>
                </div>
              </div>
            )}
          </section>

          {/* Expenses Section */}
          {event.budgets && (
            <section className="section">
              <div className="section-header">
                <h3>Витрати ({event.expenses?.length || 0})</h3>
                <button className="btn-small primary" onClick={() => setShowExpenseForm(!showExpenseForm)}>
                  + Додати
                </button>
              </div>

              {showExpenseForm && (
                <form className="inline-form" onSubmit={handleAddExpense}>
                  <input name="label" placeholder="Назва витрати" required />
                  <input name="amount" type="number" step="0.01" placeholder="Сума" required />
                  <input name="category" placeholder="Категорія" />
                  <button type="submit" className="btn-small primary">Додати</button>
                  <button type="button" className="btn-small ghost" onClick={() => setShowExpenseForm(false)}>
                    Скасувати
                  </button>
                </form>
              )}

              <div className="expense-list">
                {event.expenses?.length === 0 && <p className="muted">Немає витрат</p>}
                {event.expenses?.map((expense) => (
                  <div key={expense.id} className="expense-item">
                    <div>
                      <p className="label">{expense.label}</p>
                      {expense.category && <p className="muted small">{expense.category}</p>}
                    </div>
                    <p className="amount">
                      {expense.amount.toFixed(2)} {event.budgets?.currency}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
