import { Hero } from '@/components/home/Hero';
import { FeaturedExperiences } from '@/components/experiences/FeaturedExperiences';

export default function Home() {
  return (
    <div className="space-y-16">
      <Hero />
      <FeaturedExperiences />
    </div>
  );
}
