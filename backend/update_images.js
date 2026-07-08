const db = require('./src/config/database');

async function updateImages() {
  console.log('Updating project images...');
  
  const updates = [
    { slug: 'smart-shopping-agent', url: 'https://tareq-frontend.onrender.com/images/projects/smart_shopping_agent.png' },
    { slug: 'sunbul-coffee-trading', url: 'https://tareq-frontend.onrender.com/images/projects/sunbul_coffee_trading.png' },
    { slug: 'arabic-programming-language', url: 'https://tareq-frontend.onrender.com/images/projects/arabic_programming_language.png' },
    { slug: 'takween-ai', url: 'https://tareq-frontend.onrender.com/images/projects/takween_ai.png' }
  ];

  try {
    for (const update of updates) {
      await db.query('UPDATE projects SET cover_image = $1 WHERE slug = $2', [update.url, update.slug]);
      console.log(`Updated ${update.slug}`);
    }
    console.log('Done!');
  } catch (err) {
    console.error('Error:', err);
  } finally {
    process.exit(0);
  }
}

updateImages();
