const db = require('./src/config/database');

async function updateImages() {
  console.log('Updating project images with relative paths...');
  
  const updates = [
    { slug: 'smart-shopping-agent', url: '/images/projects/smart_shopping_agent.png' },
    { slug: 'sunbul-coffee-trading', url: '/images/projects/sunbul_coffee_trading.png' },
    { slug: 'arabic-programming-language', url: '/images/projects/arabic_programming_language.png' },
    { slug: 'takween-ai', url: '/images/projects/takween_ai.png' },
    { slug: 'al-hajjaji-real-estate', url: '/images/projects/al_hajjaji_real_estate.png' },
    { slug: 'malath-medical-clinic', url: '/images/projects/malath_medical_clinic.png' },
    { slug: 'digital-magazine-platform', url: '/images/projects/digital_magazine_platform.png' },
    { slug: 'ai-tools-hub', url: '/images/projects/ai_tools_hub.png' },
    { slug: 'ratel-app', url: '/images/projects/ratel_app.png' },
    { slug: 'an-communication-app', url: '/images/projects/an_communication_app.png' },
    { slug: 'banking-management-system', url: '/images/projects/banking_management_system.png' },
    { slug: 'rental-management-app', url: '/images/projects/rental_management_app.png' },
    { slug: 'school-management', url: '/images/projects/school_management.png' },
    { slug: 'algorithm-visualization', url: '/images/projects/algorithm_visualization.png' },
    { slug: 'yaqeen-ai', url: '/images/projects/yaqeen_ai.png' },
    { slug: 'ai-network-recovery', url: '/images/projects/ai_network_recovery.png' },
    { slug: 'youtube-dataset', url: '/images/projects/youtube_dataset.png' }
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
