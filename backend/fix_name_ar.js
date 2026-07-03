const db = require('./src/config/database');

const updates = {
  '.NET (C#)': '.NET (C#)',
  'Django (Python)': 'Django (Python)',
  'Node.js + Express': 'Node.js + Express',
  'React': 'ريأكت',
  'Flask': 'فلاسك',
  'WPF (C#)': 'WPF (C#)',
  'C++': 'سي بلس بلس',
  'PostgreSQL': 'PostgreSQL',
  'MongoDB': 'MongoDB',
  'SQLite': 'SQLite',
  'Redis': 'ريدس',
  'NoSQL': 'NoSQL',
  'Docker': 'دوكر',
  'Git / GitHub': 'جت/جتهب',
  'Azure': 'أزور',
  'AWS': 'AWS',
  'Nginx': 'Nginx',
  'CloudFlare': 'CloudFlare',
  'Linux (Ubuntu)': 'لينكس (أوبونتو)',
  'AI / ML': 'ذكاء اصطناعي / تعلم آلة',
  'TensorFlow': 'TensorFlow',
  'Pandas': 'بانداز',
  'Postman': 'بوستمان',
  'Trello': 'تريلو',
  'RabbitMQ': 'RabbitMQ',
  'Microsoft Office': 'مايكروسوفت أوفيس',
  'Software Engineering': 'هندسة برمجيات',
  'Requirements Analysis': 'تحليل المتطلبات',
  'E-Marketing': 'تسويق إلكتروني',
  'Agile / Scrum': 'أجايل/سكرم',
};

(async () => {
  for (const [name, nameAr] of Object.entries(updates)) {
    await db.query('UPDATE skills SET name_ar = $1 WHERE name = $2', [nameAr, name]);
  }
  const { rows } = await db.query("SELECT name FROM skills WHERE name_ar IS NULL OR name_ar = ''");
  console.log('Still missing name_ar:', rows.length);
  process.exit(0);
})();
