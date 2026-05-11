"use client";

import { MantineProvider, createTheme } from '@mantine/core';
import { useThemeStore } from '@/store/useThemeStore';
import { useEffect, useState } from 'react';
import AdminAppShell from './layout/AdminAppShell';
import AppearanceModal from './layout/AppearanceModal';

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const bgColor = useThemeStore((state) => state.bgColor);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const theme = createTheme({});

  return (
    <MantineProvider theme={theme} defaultColorScheme="dark">
      {/* Logic CSS Phép thuật */}
      {mounted && bgColor !== 'default' && (
        <style>{`
          :root, [data-mantine-color-scheme="dark"] {
             /* Đè màu gradient vào các biến CSS hệ thống */
             --insightGrid-background: ${bgColor} !important;
             --insightGrid-main-background: ${bgColor} !important;
          }
          body {
            /* Fix lỗi background body không ăn gradient */
            background: ${bgColor} !important;
            background-attachment: fixed;
          }
        `}</style>
      )}

      <AdminAppShell>
        {children}
      </AdminAppShell>

      <AppearanceModal />
    </MantineProvider>
  );
}