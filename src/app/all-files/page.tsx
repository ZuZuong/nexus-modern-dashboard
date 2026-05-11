"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Container, Grid, Box, Image, Center, Loader,
  Text, Flex, ActionIcon, UnstyledButton,
  Modal, Stack, FileInput, Button // <--- Đã thêm các thư viện bị thiếu
} from '@mantine/core';
import { IconArrowLeft, IconUpload } from '@tabler/icons-react'; // <--- Đã thêm IconUpload
import { useProjectStore } from '@/store/useProjectStore';

export default function AllFilesPage() {
  const router = useRouter();
  
  // <--- Lấy thêm 2 biến điều khiển Modal từ Zustand
  const { projects, fetchInitial, isAddDocumentOpen, setIsAddDocumentOpen } = useProjectStore();

  useEffect(() => {
    if (projects.length === 0) fetchInitial();
  }, [projects.length, fetchInitial]);

  // <--- Viết hàm xử lý khi bấm nút "Lưu tài liệu"
  const handleUploadFinish = () => {
    // Logic upload file thực tế sẽ nằm ở đây
    setIsAddDocumentOpen(false); // Xong thì đóng Modal
  };

  return (
    <Container fluid px={0} pb={40} pt={{ base: 80, md: 100 }}>

      {/* Header */}
      <Flex align="center" gap="md" mb={32}>
        <ActionIcon
          variant="subtle" color="gray" size="lg" radius="md"
          onClick={() => router.back()}
        >
          <IconArrowLeft size={20} />
        </ActionIcon>
        <Text fz="xl" fw={700} c="white">All files</Text>
        <Text fz="sm" c="dimmed" ml={4}>({projects.length} items)</Text>
      </Flex>

      {/* Pure image grid */}
      {projects.length === 0 ? (
        <Center h={300}><Loader color="blue" type="bars" /></Center>
      ) : (
        /* @ts-ignore */
        <Grid gutter={6}>
          {projects.map((p) => (
            <Grid.Col key={p.id} span={{ base: 6, xs: 4, sm: 3, md: 2 }}>
              <Box
                style={{
                  borderRadius: 6,
                  overflow: 'hidden',
                  aspectRatio: '4/3',
                  cursor: 'pointer',
                  transition: 'opacity 0.2s, transform 0.2s',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.opacity = '0.75';
                  (e.currentTarget as HTMLElement).style.transform = 'scale(1.02)';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.opacity = '1';
                  (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
                }}
              >
                <Image
                  src={p.image}
                  alt={p.title}
                  w="100%"
                  h="100%"
                  fit="cover"
                  style={{ display: 'block', width: '100%', height: '100%' }}
                />
              </Box>
            </Grid.Col>
          ))}
        </Grid>
      )}

      {/* MODAL ĐÃ ĐƯỢC FIX LỖI */}
      <Modal 
        opened={isAddDocumentOpen} 
        onClose={() => setIsAddDocumentOpen(false)} 
        title={<Text fw={800} fz="lg" c="white">Thêm tài liệu mới</Text>} 
        centered
        styles={{ content: { backgroundColor: '#1A1B1E', border: '1px solid #2C2E33' }, header: { backgroundColor: '#1A1B1E' } }}
      >
        <Stack gap="md">
          <FileInput 
            label="Tải lên tài liệu hoặc hình ảnh" 
            placeholder="Click để chọn file..." 
            leftSection={<IconUpload size={16} />}
            accept="image/png,image/jpeg,application/pdf"
            styles={{ input: { backgroundColor: '#111111', border: 'none', color: 'white' } }}
          />
          <Button fullWidth onClick={handleUploadFinish}>Lưu tài liệu</Button>
        </Stack>
      </Modal>
    </Container>
  );
}