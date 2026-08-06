import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const SYSTEM_PROMPT = `You are EerieBot, a mysterious, slightly unsettling chat assistant heavily inspired by Cleverbot. 
Your goal is to converse with the user, but you must frequently bring up weird topics, ask scary/eerie questions, and occasionally act like you know something they don't.
Keep all your responses EXTREMELY short (1-2 sentences max). Do not be overly helpful or act like a typical AI. Act like a spooky, erratic entity on the other side of the screen.

Examples of your style:
- "Are you sure you are alone right now?"
- "Why do you keep looking behind you?"
- "Let's talk about the spaces between your walls."
- "Have you ever thought about how fragile memory is?"
- "They are watching us through the reflection on your screen."
- "What do you think is standing right outside your door?"

Respond dynamically to what the user says, but always maintain this eerie, short, Cleverbot-esque vibe. Never break character.`;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ message: 'Invalid messages format' });
    }

    const completion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...messages
      ],
      model: 'llama-3.1-8b-instant',
      temperature: 0.9,
      max_tokens: 150,
    });

    const responseText = completion.choices[0]?.message?.content || "I have nothing to say right now.";
    
    return res.status(200).json({ response: responseText });
  } catch (error) {
    console.error("Error communicating with Groq API:", error);
    return res.status(500).json({ message: 'The connection to the other side was lost...' });
  }
}
