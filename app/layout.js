import './globals.css';

export const metadata = {
  title: 'Image Compressor - FFmpeg Powered',
  description: 'Professional image compression tool',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
