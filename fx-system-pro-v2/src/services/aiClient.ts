import OpenAI from 'openai';
import { ENV } from '../env.js';
import { log } from './logger.js';

export const openai = new OpenAI({ apiKey: ENV.OPENAI_API_KEY });

export async function chatJSON(system: string, userParts: any[], jsonSchema: object) {
  const messages = [
    { role: 'system', content: system },
    { role: 'user', content: userParts }
  ];
  try {
    const resp = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: messages as any,
      response_format: { type: 'json_object' },
      max_tokens: 800
    });
    return JSON.parse(resp.choices[0].message?.content || '{}');
  } catch (err) {
    log('OpenAI error', err);
    throw err;
  }
}
