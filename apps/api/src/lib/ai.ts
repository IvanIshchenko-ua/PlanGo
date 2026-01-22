import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || ''
});

interface TripPlanRequest {
  destination: string;
  startDate: string;
  endDate: string;
  budget?: number;
  interests?: string[];
}

interface PlaceRecommendation {
  name: string;
  description: string;
  estimatedCost: number;
  duration: string;
  category: string;
}

interface DayPlan {
  day: number;
  date: string;
  places: PlaceRecommendation[];
  totalEstimatedCost: number;
}

interface TripPlan {
  destination: string;
  days: DayPlan[];
  totalBudget: number;
  summary: string;
}

export async function generateTripPlan(request: TripPlanRequest): Promise<TripPlan> {
  const start = new Date(request.startDate);
  const end = new Date(request.endDate);
  const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  const prompt = `
Створи детальний план подорожі для ${request.destination} на ${days} днів (з ${request.startDate} по ${request.endDate}).
${request.budget ? `Бюджет: ${request.budget} USD.` : ''}
${request.interests?.length ? `Інтереси: ${request.interests.join(', ')}.` : ''}

Для кожного дня надай:
- 3-5 місць для відвідування
- Назву, короткий опис, орієнтовну вартість (USD), тривалість візиту, категорію (культура/природа/їжа/розваги)

Відповідь у форматі JSON:
{
  "days": [
    {
      "day": 1,
      "places": [
        {
          "name": "Назва місця",
          "description": "Опис (українською)",
          "estimatedCost": 20,
          "duration": "2 години",
          "category": "культура"
        }
      ]
    }
  ],
  "summary": "Короткий підсумок подорожі українською"
}
`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'Ти експерт з планування подорожей. Відповідай завжди JSON, використовуй українську мову для описів.'
        },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      response_format: { type: 'json_object' }
    });

    const result = JSON.parse(completion.choices[0].message.content || '{}');
    
    // Add dates and calculate totals
    const dayPlans: DayPlan[] = result.days.map((day: any, idx: number) => {
      const date = new Date(start);
      date.setDate(date.getDate() + idx);
      const totalCost = day.places.reduce((sum: number, p: any) => sum + (p.estimatedCost || 0), 0);
      return {
        day: idx + 1,
        date: date.toISOString().split('T')[0],
        places: day.places,
        totalEstimatedCost: totalCost
      };
    });

    const totalBudget = dayPlans.reduce((sum, d) => sum + d.totalEstimatedCost, 0);

    return {
      destination: request.destination,
      days: dayPlans,
      totalBudget,
      summary: result.summary || 'План подорожі згенеровано'
    };
  } catch (error: any) {
    console.error('OpenAI error:', error);
    throw new Error('Не вдалося згенерувати план подорожі');
  }
}
