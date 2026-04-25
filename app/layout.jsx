import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata = {
  title: 'CorpNexus EDMS',
  description: 'Connect Your People. Command Your Data. Conquer Your Goals.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <Navbar />
        <main className="max-w-7xl mx-auto p-6">{children}</main>
      </body>
    </html>
  );
}
