import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Linkwell Gadgets | Invoice Studio',
  description: 'Create polished Linkwell Gadgets invoices and warranty receipts in seconds.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
