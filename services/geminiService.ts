export const generateText = async (prompt: string, systemInstruction?: string): Promise<string> => {
  try {
    const response = await fetch('/api/gemini/text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, systemInstruction }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(typeof data.error === 'string' ? data.error : `Request failed (${response.status})`);
    }
    return typeof data.text === 'string' ? data.text : '';
  } catch (error) {
    console.error('Error generating text:', error);
    return error instanceof Error
      ? error.message
      : 'Sorry, I encountered an error. Please try again.';
  }
};