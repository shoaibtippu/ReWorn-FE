import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { default: 'RE:WORN — Pre-loved fashion in Pakistan', template: '%s | RE:WORN' },
  description: 'Buy and sell pre-loved fashion in Pakistan. RE:WORN is a premium peer-to-peer marketplace for thrift and second-hand clothing.',
  keywords: ['thrift', 'second hand', 'pre-loved', 'fashion', 'Pakistan', 'buy', 'sell'],
};

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
