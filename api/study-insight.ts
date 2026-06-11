import { GoogleGenAI } from '@google/genai';

interface StudyInsightRequest {
  weakSubject?: unknown;
  score?: unknown;
  wrongTopics?: unknown;
}

const sendJson = (
  response: any,
  status: number,
  body: Record<string, unknown>
) => {
  response.status(status).json(body);
};

export default async function handler(request: any, response: any) {
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return sendJson(response, 405, { error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return sendJson(response, 500, {
      error: 'GEMINI_API_KEY is not configured',
    });
  }

  const body = (request.body || {}) as StudyInsightRequest;
  const weakSubject =
    typeof body.weakSubject === 'string' ? body.weakSubject.trim() : '';
  const score =
    typeof body.score === 'number' && Number.isFinite(body.score)
      ? Math.max(0, Math.min(100, body.score))
      : null;
  const wrongTopics = Array.isArray(body.wrongTopics)
    ? body.wrongTopics
        .filter((topic): topic is string => typeof topic === 'string')
        .map((topic) => topic.trim())
        .filter(Boolean)
        .slice(0, 3)
    : [];

  if (!weakSubject || score === null) {
    return sendJson(response, 400, {
      error: 'weakSubject and score are required',
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const topics =
      wrongTopics.length > 0 ? wrongTopics.join(', ') : '전반적인 개념';
    const prompt = [
      'You are an expert tutor for the Architect Exam in Korea.',
      `Weakest subject: ${weakSubject}`,
      `Accuracy: ${score}%`,
      `Recently failed topics: ${topics}`,
      'Provide a specific, actionable study recommendation in Korean.',
      'Keep it encouraging and professional, within 150 Korean characters.',
    ].join('\n');

    const result = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    const insight = result.text?.trim();

    if (!insight) {
      throw new Error('Gemini returned an empty response');
    }

    return sendJson(response, 200, { insight });
  } catch (error) {
    console.error('Gemini API error:', error);
    return sendJson(response, 502, {
      error: 'Failed to generate study insight',
    });
  }
}
