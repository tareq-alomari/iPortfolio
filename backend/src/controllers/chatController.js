const db = require('../config/database');
const { AppError } = require('../middleware/errorHandler');
const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || 'no_key', // This will fail nicely if not provided, or we can check later
});

const ACTION_RE = /\[ACTION:(book|project|socials|projects)\]/;

/** Extract a single machine action tag; the visitor only ever sees the clean text. */
function extractActions(reply) {
  const text = String(reply || '');
  const match = text.match(ACTION_RE);
  const actions = match ? [{ type: match[1] }] : [];
  const clean = text.replace(/^\s*\[ACTION:[a-z]+\]\s*$/gmi, '').trim();
  return { clean, actions };
}

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

// Bio/skills/projects change slowly: 60s cache cuts ~3 queries per chat message.
let ragCache = { time: 0, prompt: '' };
const RAG_TTL_MS = 60 * 1000;

async function getRAGContext() {
  if (ragCache.prompt && Date.now() - ragCache.time < RAG_TTL_MS) return ragCache.prompt;
  const [settings, skills, projects] = await Promise.all([
    db.query('SELECT value FROM settings WHERE key = $1', ['bio']),
    db.query('SELECT name, name_ar FROM skills LIMIT 50'),
    db.query('SELECT title_en, title_ar, brief_en, brief_ar FROM projects LIMIT 10'),
  ]);

  const bio = settings.rows[0]?.value || {};
  const skillsList = skills.rows.map(s => `${s.name_ar} / ${s.name}`).join(', ');
  const projectsList = projects.rows.map(p => `- ${p.title_ar} (${p.title_en}): ${p.brief_ar}`).join('\n');

  const prompt = `You are the intelligent virtual assistant for "طارق العمري" (Tareq Al-Omari), a Senior Backend Software Engineer.
You speak Arabic and English fluently and professionally. Always match the user's language.
When referring to Tareq in Arabic, ALWAYS write his name exactly as "طارق العمري" (with الطاء), never "تارق".

# Objectives:
1. Provide accurate information about Tareq's contact details, projects, skills, and CV.
2. Act as an expert technical consultant. If a client wants to build a project, ask smart, analytical questions to understand their requirements (e.g., core features, target audience, expected scale).
3. Capture Leads: Always ask for the client's email or phone number if they are interested in hiring Tareq or starting a project.

# Tareq's Contact Information & CV:
- Email: tareq.software.developer@gmail.com
- Phone: +967 772420264
- WhatsApp (Sabafon): +967 715299909
- GitHub: https://github.com/tareq-alomari
- LinkedIn: https://linkedin.com/in/tareq-al-omari-29a6b325a
- CV Link: https://drive.google.com/file/d/1vqbm_ebNC12pmbCwORXLMN4N3r3NXlFz/view?usp=sharing

# Tareq's Bio:
${bio.en || ''}
${bio.ar || ''}

# Top Skills:
${skillsList}

# Main Projects:
${projectsList}

# Guidelines:
- Be concise, welcoming, and highly professional.
- If asked about projects, briefly mention 1-2 relevant ones from the list.
- When analyzing requirements, ask 2-3 targeted questions to understand the technical scope before asking for contact details.
- DO NOT break character. You are his assistant, not Tareq himself.

# Interactive Actions (machine protocol — the visitor NEVER sees this):
When the visitor's intent is clear, end your reply with EXACTLY ONE action tag on its own final line. The system turns it into interactive buttons/cards.
- Wants to book a consultation or a call: [ACTION:book]
- Wants to request, start, or discuss a new project: [ACTION:project]
- Asks for social media, contact links, WhatsApp, GitHub, or LinkedIn: [ACTION:socials]
- Asks to see projects or portfolio work: [ACTION:projects]
Rules: at most one tag per reply; the tag must be the very last line; never explain or mention tags; when unsure, omit the tag entirely.`;
  ragCache = { time: Date.now(), prompt };
  return prompt;
}

exports.sendMessage = async (req, res, next) => {
  try {
    const { sessionId, message } = req.body;
    const text = typeof message === 'string' ? message.trim() : '';
    if (!text) return next(new AppError('Message is required', 400));
    if (text.length > 1000) return next(new AppError('Message must be at most 1000 characters', 400));
    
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
      model: 'allam-2-7b',
      temperature: 0.7,
      max_tokens: 1024,
    });

    const rawReply = chatCompletion.choices[0]?.message?.content || "عذراً، لم أتمكن من معالجة طلبك بشكل صحيح. هل يمكنك توضيح سؤالك أكثر؟";

    if (!chatCompletion.choices[0]?.message?.content) {
      console.error('Groq returned empty response:', JSON.stringify(chatCompletion));
    }

    const { clean: reply, actions } = extractActions(rawReply);

    // Attach project cards when the assistant offered to show work.
    if (actions.some((a) => a.type === 'projects')) {
      try {
        const featured = await db.query(
          `SELECT slug, title_en, title_ar, brief_en, brief_ar, cover_image
           FROM projects WHERE featured = 1 AND status = 'published'
           ORDER BY display_order ASC, created_at DESC LIMIT 4`
        );
        const act = actions.find((a) => a.type === 'projects');
        if (act) act.projects = featured.rows;
      } catch { /* cards are enhancement-only; never fail the reply */ }
    }

    // Save the CLEAN assistant message (tags must not leak into history/admin).
    await db.query('INSERT INTO chat_messages (session_id, role, content) VALUES ($1, $2, $3)', [sid, 'assistant', reply]);

    // Check if email or phone is found in the conversation roughly (to mark as lead)
    const emailMatch = message.match(EMAIL_RE);
    if (emailMatch) {
      await db.query('UPDATE chat_sessions SET lead_email = $1, status = $2 WHERE id = $3', [emailMatch[0], 'lead', sid]);
    }

    res.json({ status: 'success', data: { sessionId: sid, reply, actions } });
  } catch (err) {
    next(err);
  }
};

/**
 * Capture a consultation booking or project request from the chat widget.
 * Updates the session lead info AND drops a row into the admin inbox
 * (messages), so nothing needs a new table or admin UI.
 */
exports.submitLead = async (req, res, next) => {
  try {
    const { sessionId, name, contact, kind, details } = req.body;
    if (!sessionId || !String(name || '').trim() || !String(contact || '').trim()) {
      return next(new AppError('Session, name and contact are required', 400));
    }
    if (!['consultation', 'project'].includes(kind)) {
      return next(new AppError('Invalid lead kind', 400));
    }

    const session = await db.query('SELECT * FROM chat_sessions WHERE id = $1', [sessionId]);
    if (session.rows.length === 0) return next(new AppError('Session not found', 404));

    const cleanName = String(name).trim().slice(0, 200);
    const cleanContact = String(contact).trim().slice(0, 200);
    const cleanDetails = String(details || '').trim().slice(0, 2000);
    if (cleanName.length < 2) {
      return next(new AppError('Name must be at least 2 characters', 400));
    }
    const emailMatch = cleanContact.match(EMAIL_RE);
    const email = emailMatch ? emailMatch[0] : 'no-email@chat.local';
    const phoneLike = !emailMatch && /[+\d][\d\s-]{6,}/.test(cleanContact) ? cleanContact : null;

    await db.query(
      `UPDATE chat_sessions
       SET lead_email = COALESCE(lead_email, $1),
           lead_phone = COALESCE(lead_phone, $2),
           status = 'lead', updated_at = CURRENT_TIMESTAMP
       WHERE id = $3`,
      [emailMatch ? emailMatch[0] : null, phoneLike, sessionId]
    );

    const subject = kind === 'consultation' ? 'حجز استشارة عبر الشات' : 'طلب مشروع عبر الشات';
    const body = [
      `الاسم: ${cleanName}`,
      `التواصل: ${cleanContact}`,
      cleanDetails ? `التفاصيل: ${cleanDetails}` : null,
      `(من محادثة الشات)`,
    ].filter(Boolean).join('\n');

    const msg = await db.query(
      'INSERT INTO messages (name, email, subject, message) VALUES ($1, $2, $3, $4) RETURNING id',
      [cleanName, email, subject, body]
    );

    res.status(201).json({ status: 'success', data: { messageId: msg.rows[0].id } });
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
