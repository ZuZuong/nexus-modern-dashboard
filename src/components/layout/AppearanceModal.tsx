"use client";

import { Modal, Text, Box, Group, SegmentedControl, useMantineColorScheme, Stack, UnstyledButton } from '@mantine/core';
import { IconSun, IconMoon } from '@tabler/icons-react';
import { useThemeStore } from '@/store/useThemeStore';

export default function AppearanceModal() {
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const { isModalOpen, closeModal, bgColor, setBgColor } = useThemeStore();

  const gradients = [
    { name: 'Carbon', value: 'linear-gradient(135deg, #171717 0%, #000000 100%)' },
    { name: 'Deep Ocean', value: 'linear-gradient(135deg, #0f172a 0%, #020617 100%)' },
    { name: 'Midnight', value: 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)' },
    { name: 'Dark Forest', value: 'linear-gradient(135deg, #064e3b 0%, #022c22 100%)' },
    { name: 'Royal Velvet', value: 'linear-gradient(135deg, #2e1065 0%, #170d2e 100%)' },
    { name: 'Dark Aurora', value: 'linear-gradient(135deg, #111827 0%, #312e81 100%)' },
  ];

  // Mẹo: Nếu đang có màu gradient (bgColor !== default) thì giá trị thanh gạt là 'custom' 
  // (không trùng với light/dark nên nó sẽ không highlight ô nào cả)
  const currentControlValue = bgColor === 'default' ? colorScheme : 'custom';

  const handleModeChange = (value: string) => {
    // Khi bấm vào Light hoặc Dark, xóa sạch Gradient và cập nhật mode
    setBgColor('default');
    setColorScheme(value as any);
  };

  return (
    <Modal
      opened={isModalOpen}
      onClose={closeModal}
      title={<Text fw={700} c="white">Cài đặt giao diện</Text>}
      centered
      radius="md"
      overlayProps={{ backgroundOpacity: 0.55, blur: 3 }}
      styles={{ 
        content: { backgroundColor: '#1A1B1E', border: '1px solid #2C2E33' }, 
        header: { backgroundColor: '#1A1B1E' } 
      }}
    >
      <Stack gap="xl">
        <Box>
          <Text fz="sm" fw={600} c="white" mb={10}>Chế độ cơ bản</Text>
          <SegmentedControl
            fullWidth
            value={currentControlValue}
            onChange={handleModeChange}
            data={[
              { label: <Group gap="xs" justify="center"><IconSun size={14} /> Light</Group>, value: 'light' },
              { label: <Group gap="xs" justify="center"><IconMoon size={14} /> Dark</Group>, value: 'dark' },
            ]}
            bg="#111111"
            styles={{ label: { color: 'white' } }}
          />
        </Box>

        <Box>
          <Text fz="sm" fw={600} c="white" mb={10}>Premium Gradients (Dark Mode)</Text>
          <Group gap="md">
            {gradients.map((g) => (
              <UnstyledButton
                key={g.name}
                onClick={() => {
                  setBgColor(g.value);
                  // Ép về dark mode ngầm để các component bên trong vẫn hiển thị style tối
                  setColorScheme('dark'); 
                }}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: g.value,
                  border: bgColor === g.name || bgColor === g.value ? '2px solid white' : '1px solid #2C2E33',
                  transition: 'all 0.2s ease',
                  boxShadow: bgColor === g.value ? '0 0 15px rgba(255,255,255,0.2)' : 'none'
                }}
                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              />
            ))}
          </Group>
        </Box>
      </Stack>
    </Modal>
  );
}