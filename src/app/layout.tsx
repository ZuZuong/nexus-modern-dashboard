import '@mantine/core/styles.css';
import { ColorSchemeScript, mantineHtmlProps } from '@mantine/core';
import ThemeProvider from '../components/ThemeProvider';

export const metadata = {
  title: 'Nexus Admin Dashboard',
  description: 'Professional Dashboard Built with Next.js and Mantine',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" {...mantineHtmlProps} suppressHydrationWarning>
      <head>
        <ColorSchemeScript />
        <style>{`
          :root {
            --insightGrid-background: #111111;
            --insightGrid-main-background: #f8f9fa;
          }
          [data-mantine-color-scheme="dark"] {
             --insightGrid-background: #2C2E33;
             --insightGrid-main-background: #1A1B1E;
          }
        `}</style>
      </head>
      <body suppressHydrationWarning>
        {/* ThemeProvider (Client Component) sẽ gánh vác toàn bộ logic giao diện */}
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}