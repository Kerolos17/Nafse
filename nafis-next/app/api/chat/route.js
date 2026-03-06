import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const body = await req.json();
    const { messages, apiKey, system } = body;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API Key is required.' },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });

    // Format history for Gemini SDK
    const history = messages.slice(0, -1).map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    const lastMessage = messages[messages.length - 1].content;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        ...history,
        { role: 'user', parts: [{ text: lastMessage }] }
      ],
      config: {
        systemInstruction: system || "أنت مساعد ذكي ومحفز للإنتاجية.",
      }
    });

    return NextResponse.json({
      role: 'assistant',
      content: [{ type: 'text', text: response.text }]
    });

  } catch (error) {
    console.error('Gemini API Error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء معالجة الطلب في السيرفر.' },
      { status: 500 }
    );
  }
}
