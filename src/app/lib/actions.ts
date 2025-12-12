'use server';

import type { AnalysisResult } from './definitions';

/**
 * Calls the Flask backend to analyze a message.
 * Note: This function is now designed to be called from the client-side
 * as it fetches from a local backend URL.
 */
export async function analyzeMessage(message: string): Promise<AnalysisResult> {
  if (!message) {
    return {
      isToxic: false,
      label: 'Safe',
      type: '—',
      confidence: 0,
      highlights: [],
      suggestedReplies: [],
    };
  }

  try {
    const response = await fetch('http://localhost:5000/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
      throw new Error(`API call failed with status: ${response.status}`);
    }

    const data = await response.json();

    // The backend response is slightly different, so we adapt it here.
    const isToxic = data.label === 'toxic';
    const highlights = data.highlights?.map((h: any) => h.word) || [];

    return {
      isToxic,
      label: isToxic ? 'Toxic' : 'Safe',
      type: data.type,
      confidence: Math.round(data.confidence * 100),
      highlights: highlights,
      suggestedReplies: data.suggested_replies || [],
    };
  } catch (error) {
    console.error('Error analyzing message:', error);
    // Return a default error state
    return {
      isToxic: true,
      label: 'Toxic',
      type: 'Error',
      confidence: 100,
      highlights: [],
      suggestedReplies: [
        "Could not connect to analysis backend.",
        "Please check if the server is running.",
      ],
    };
  }
}
