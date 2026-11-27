
import { prisma } from './config/prisma.js';

async function seed() {
  console.log('Seeding reference categories...');
  const categories = [
    { slug: 'food-culinary', label: 'Food and Culinary', sortOrder: 1 },
    { slug: 'travel-tourism', label: 'Travel and Tourism', sortOrder: 2 },
    { slug: 'fashion-style', label: 'Fashion and Style', sortOrder: 3 },
    { slug: 'lifestyle', label: 'Lifestyle', sortOrder: 4 },
    { slug: 'photography', label: 'Photography', sortOrder: 5 },
    { slug: 'videography', label: 'Videography', sortOrder: 6 },
    { slug: 'film-production', label: 'Film and Production', sortOrder: 7 },
    { slug: 'music', label: 'Music', sortOrder: 8 },
    { slug: 'art-illustration', label: 'Art and Illustration', sortOrder: 9 },
    { slug: 'comedy-entertainment', label: 'Comedy and Entertainment', sortOrder: 10 },
    { slug: 'education', label: 'Education', sortOrder: 11 },
    { slug: 'technology', label: 'Technology', sortOrder: 12 },
    { slug: 'fitness-wellness', label: 'Fitness and Wellness', sortOrder: 13 },
    { slug: 'gaming', label: 'Gaming', sortOrder: 14 },
    { slug: 'beauty', label: 'Beauty', sortOrder: 15 },
    { slug: 'business', label: 'Business', sortOrder: 16 },
    { slug: 'culture-community', label: 'Culture and Community', sortOrder: 17 },
    { slug: 'other-creative', label: 'Other Creative Fields', sortOrder: 18 }
  ];

  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { label: c.label, sortOrder: c.sortOrder },
      create: c
    });
  }
  console.log(`Seeded ${categories.length} categories.`);

  console.log('Seeding locations...');
  const india = await prisma.location.upsert({
    where: { name_kind: { name: 'India', kind: 'COUNTRY' } },
    update: {},
    create: { kind: 'COUNTRY', name: 'India', slug: 'india' }
  });

  const cg = await prisma.location.upsert({
    where: { name_kind: { name: 'Chhattisgarh', kind: 'STATE' } },
    update: {},
    create: { kind: 'STATE', name: 'Chhattisgarh', slug: 'chhattisgarh', parentId: india.id }
  });

  const districtsAndCities = [
    { name: 'Raipur', kind: 'DISTRICT', slug: 'raipur' },
    { name: 'Durg', kind: 'DISTRICT', slug: 'durg' },
    { name: 'Bilaspur', kind: 'DISTRICT', slug: 'bilaspur' },
    { name: 'Bastar', kind: 'DISTRICT', slug: 'bastar' },
    { name: 'Korba', kind: 'DISTRICT', slug: 'korba' },
    { name: 'Raigarh', kind: 'DISTRICT', slug: 'raigarh' },
    { name: 'Surguja', kind: 'DISTRICT', slug: 'surguja' },
    { name: 'Bhilai', kind: 'CITY', slug: 'bhilai' },
    { name: 'Jagdalpur', kind: 'CITY', slug: 'jagdalpur' }
  ];

  for (const loc of districtsAndCities) {
    await prisma.location.upsert({
      where: { name_kind: { name: loc.name, kind: loc.kind } },
      update: {},
      create: { ...loc, parentId: cg.id }
    });
  }
  console.log(`Seeded locations.`);

  console.log('Seeding platform settings...');
  const settings = [
    { key: 'registration.mode', value: 'OPEN' },
    { key: 'admission.enabled', value: true },
    { key: 'admission.max_active_sessions', value: 50 },
    { key: 'admission.per_minute', value: 20 },
    { key: 'admission.per_hour', value: 400 },
    { key: 'admission.batch_size', value: 10 },
    { key: 'admission.token_ttl_minutes', value: 45 },
    { key: 'admission.auto_pause_on_critical', value: true },
    { key: 'applications.resubmission_cooldown_days', value: 30 },
    { key: 'review.require_profile_review', value: true },
    { key: 'consent.current_version', value: '2026-11-v1' }
  ];

  for (const s of settings) {
    await prisma.platformSetting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: { key: s.key, value: s.value }
    });
  }
  console.log('Seeded platform settings.');
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
