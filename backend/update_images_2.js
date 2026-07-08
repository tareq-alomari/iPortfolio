const db = require('./src/config/database');

async function updateImages() {
  console.log('Updating project images...');
  
  const updates = [
    { slug: 'al-hajjaji-real-estate', url: 'https://tareq-frontend.onrender.com/images/projects/al_hajjaji_real_estate.png' },
    { slug: 'malath-medical-clinic', url: 'https://tareq-frontend.onrender.com/images/projects/malath_medical_clinic.png' },
    { slug: 'digital-magazine-platform', url: 'https://tareq-frontend.onrender.com/images/projects/digital_magazine_platform.png' },
    { slug: 'ai-tools-hub', url: 'https://tareq-frontend.onrender.com/images/projects/ai_tools_hub.png' },
    { slug: 'ratel-app', url: 'https://tareq-frontend.onrender.com/images/projects/ratel_app.png' },
    { slug: 'an-communication-app', url: 'https://tareq-frontend.onrender.com/images/projects/an_communication_app.png' },
    { slug: 'banking-management-system', url: 'https://tareq-frontend.onrender.com/images/projects/banking_management_system.png' },
    { slug: 'rental-management-app', url: 'https://tareq-frontend.onrender.com/images/projects/rental_management_app.png' },
    { slug: 'school-management', url: 'https://tareq-frontend.onrender.com/images/projects/school_management.png' },
    { slug: 'algorithm-visualization', url: 'https://tareq-frontend.onrender.com/images/projects/algorithm_visualization.png' },
    { slug: 'yaqeen-ai', url: 'https://tareq-frontend.onrender.com/images/projects/yaqeen_ai.png' },
    { slug: 'ai-network-recovery', url: 'https://tareq-frontend.onrender.com/images/projects/ai_network_recovery.png' },
    { slug: 'youtube-dataset', url: 'https://tareq-frontend.onrender.com/images/projects/youtube_dataset.png' }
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
