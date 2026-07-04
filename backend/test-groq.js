require('dotenv').config();
const Groq = require('groq-sdk');
const db = require('./src/config/database');

async function test() {
  try {
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    const chatCompletion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: 'test message' }],
      model: 'llama-3.3-70b-versatile',
    });
    console.log('Groq Response:', chatCompletion.choices[0]?.message?.content);
  } catch (err) {
    console.error('Groq Error:', err.message);
  }
}
test().then(() => process.exit(0));
