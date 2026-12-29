import type { Metadata } from 'next';
import AboutContent from './about-content';

export const metadata: Metadata = {
  title: 'About the troupe · Dongcun Xinfu',
  description: 'About Dongcun Xinfu Shanzhai Chaoshan Opera Troupe and its itinerant practice.',
};

export default function AboutPage() {
  return <AboutContent />;
}
