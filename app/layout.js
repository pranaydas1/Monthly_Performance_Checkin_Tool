import './globals.css';

export const metadata = { title: 'Crystal People (Lite)' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
