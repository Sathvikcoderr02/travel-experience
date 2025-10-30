import { notFound } from 'next/navigation';
import { getExperienceById } from '@/lib/api/experiences';
import ExperiencePageClient from './ExperiencePageClient';

export default async function ExperiencePage({ params }: { params: { id: string } }) {
  console.log('Fetching experience with ID:', params.id);
  const experience = await getExperienceById(params.id);
  console.log('Experience data:', experience);

  if (!experience) {
    console.error('Experience not found');
    notFound();
  }

  return <ExperiencePageClient experience={experience} />;
}
