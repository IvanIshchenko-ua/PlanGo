const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

interface ApiError {
  message: string;
  issues?: unknown;
}

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('accessToken');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options?.headers
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const error: ApiError = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message);
  }

  return response.json();
}

export const api = {
  auth: {
    signup: (data: { email: string; password: string; name?: string }) =>
      request<{ user: any; accessToken: string; refreshToken: string }>('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    login: (data: { email: string; password: string }) =>
      request<{ user: any; accessToken: string; refreshToken: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    refresh: (refreshToken: string) =>
      request<{ accessToken: string }>('/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({ refreshToken })
      })
  },
  users: {
    me: () => request<any>('/users/me')
  },
  events: {
    list: () => request<any[]>('/events'),
    create: (data: any) =>
      request<any>('/events', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    get: (id: string) => request<any>(`/events/${id}`),
    update: (id: string, data: any) =>
      request<any>(`/events/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),
    delete: (id: string) =>
      fetch(`${API_URL}/events/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
      })
  },
  tasks: {
    create: (eventId: string, data: any) =>
      request<any>(`/events/${eventId}/tasks`, {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    update: (id: string, data: any) =>
      request<any>(`/tasks/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data)
      }),
    delete: (id: string) =>
      fetch(`${API_URL}/tasks/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` }
      })
  },
  budgets: {
    set: (eventId: string, data: { planned: number; currency?: string }) =>
      request<any>(`/events/${eventId}/budget`, {
        method: 'PUT',
        body: JSON.stringify(data)
      }),
    addExpense: (eventId: string, data: { label: string; amount: number; category?: string }) =>
      request<any>(`/events/${eventId}/budget/expenses`, {
        method: 'POST',
        body: JSON.stringify(data)
      })
  },
  ai: {
    generatePlan: (data: {
      destination: string;
      startDate: string;
      endDate: string;
      budget?: number;
      interests?: string[];
    }) =>
      request<any>('/ai/generate-plan', {
        method: 'POST',
        body: JSON.stringify(data)
      }),
    applyPlan: (eventId: string, plan: any) =>
      request<any>('/ai/apply-plan', {
        method: 'POST',
        body: JSON.stringify({ eventId, plan })
      })
  }
};
