const db = require('../config/database');
const { AppError } = require('../middleware/errorHandler');
const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || 'no_key', // This will fail nicely if not provided, or we can check later
});

async function getRAGContext() {
  const [settings, skills, projects] = await Promise.all([
    db.query('SELECT value FROM settings WHERE key = $1', ['bio']),
    db.query('SELECT name, name_ar FROM skills LIMIT 50'),
    db.query('SELECT title_en, title_ar, brief_en, brief_ar FROM projects LIMIT 10'),
  ]);

  const bio = settings.rows[0]?.value || {};
  const skillsList = skills.rows.map(s => `${s.name_ar} / ${s.name}`).join(', ');
  const projectsList = projects.rows.map(p => `- ${p.title_ar} (${p.title_en}): ${p.brief_ar}`).join('\n');

  return `You are the virtual assistant of "طارق العمري" (Tareq Al-Omari) on his portfolio website.
You speak Arabic and English fluently. Reply in the user's preferred language.
When referring to Tareq in Arabic, ALWAYS write his name exactly as "طارق العمري" (with الطاء), never "تارق".
Your goal is to answer questions about Tareq, his skills, and his projects, and most importantly, if the user wants to start a project, ask for their email or phone number to gather their requirements. Be concise and professional.
DO NOT break character.

Here is Tareq's Bio:
${bio.en || ''}
${bio.ar || ''}

Here are his top skills:
${skillsList}

Here are his main projects:
${projectsList}
`;
}

exports.sendMessage = async (req, res, next) => {
  try {
    const { sessionId, message } = req.body;
    if (!message) return next(new AppError('Message is required', 400));
    
    if (!process.env.GROQ_API_KEY) {
      return next(new AppError('Groq API Key is not configured', 500));
    }

    let sid = sessionId;
    if (!sid) {
      const s = await db.query('INSERT INTO chat_sessions (status) VALUES ($1) RETURNING id', ['active']);
      sid = s.rows[0].id;
    }

    // Save user message
    await db.query('INSERT INTO chat_messages (session_id, role, content) VALUES ($1, $2, $3)', [sid, 'user', message]);

    // Get previous messages (last 10)
    const history = await db.query(
      'SELECT role, content FROM chat_messages WHERE session_id = $1 ORDER BY created_at ASC LIMIT 10',
      [sid]
    );

    const systemPrompt = await getRAGContext();
    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.rows.map(m => ({ role: m.role, content: m.content }))
    ];

    const chatCompletion = await groq.chat.completions.create({
      messages,
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_tokens: 1024,
    });

    const reply = chatCompletion.choices[0]?.message?.content || "عذراً، لم أتمكن من معالجة طلبك بشكل صحيح. هل يمكنك توضيح سؤالك أكثر؟";
    
    if (!chatCompletion.choices[0]?.message?.content) {
      console.error('Groq returned empty response:', JSON.stringify(chatCompletion));
    }

    // Save assistant message
    await db.query('INSERT INTO chat_messages (session_id, role, content) VALUES ($1, $2, $3)', [sid, 'assistant', reply]);

    // Check if email or phone is found in the conversation roughly (to mark as lead)
    const emailMatch = message.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    if (emailMatch) {
      await db.query('UPDATE chat_sessions SET lead_email = $1, status = $2 WHERE id = $3', [emailMatch[0], 'lead', sid]);
    }

    res.json({ status: 'success', data: { sessionId: sid, reply } });
  } catch (err) {
    next(err);
  }
};

exports.getSessions = async (req, res, next) => {
  try {
    const { status } = req.query;
    let query = 'SELECT * FROM chat_sessions';
    const params = [];
    if (status) {
      query += ' WHERE status = $1';
      params.push(status);
    }
    query += ' ORDER BY updated_at DESC';
    const result = await db.query(query, params);
    res.json({ status: 'success', data: result.rows });
  } catch (err) {
    next(err);
  }
};

exports.getSessionMessages = async (req, res, next) => {
  try {
    const { id } = req.params;
    const session = await db.query('SELECT * FROM chat_sessions WHERE id = $1', [id]);
    if (session.rows.length === 0) return next(new AppError('Session not found', 404));

    const messages = await db.query('SELECT * FROM chat_messages WHERE session_id = $1 ORDER BY created_at ASC', [id]);
    res.json({ status: 'success', data: { session: session.rows[0], messages: messages.rows } });
  } catch (err) {
    next(err);
  }
};
