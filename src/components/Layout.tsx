import type { ReactNode } from 'react';
import { useLocation } from 'react-router';
import Navbar from './Navbar';
import Footer from './Footer';

export default function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const isDesigner = location.pathname === '/designer';

  // Designer is full-screen, no nav/footer
  if (isDesigner) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-[100dvh] flex flex-col" style={{ backgroundColor: '#0B0E14' }}>
      <Navbar />
      <main className="flex-1 pt-14">{children}</main>
      <Footer />
    </div>
  );
}
