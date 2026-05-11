"use client";

import { useState, useEffect } from 'react';
import { Container, Grid, Center, Loader, Text, Flex, Box, Modal, FileInput, Button, Stack } from '@mantine/core';
import { IconFolder, IconUpload } from '@tabler/icons-react';
import { useProjectStore, Project } from '@/store/useProjectStore';
import FolderCard from '@/components/FolderCard';
import ProjectDetailModal from '@/components/ProjectDetailModal';

export default function AllFoldersPage() {
  const { 
    projects, toggleFavourite, markAsRecent, 
    isAddDocumentOpen, setIsAddDocumentOpen,
    activeModalProject, setActiveModalProject
  } = useProjectStore();

  const [selected, setSelected] = useState<Project | null>(null);

  // Khi navigate từ trang khác (vd: Team) có set activeModalProject → tự mở popup
  useEffect(() => {
    if (activeModalProject) {
      setSelected(activeModalProject);
      setActiveModalProject(null); // Reset sau khi đã mở để tránh re-trigger
    }
  }, []);

  const handleUploadFinish = () => setIsAddDocumentOpen(false);

  return (
    <Container fluid px={0} pb={40} pt={{ base: 80, md: 100 }}>
      <Flex align="center" gap="xs" mb="xl">
        <IconFolder size={24} color="var(--mantine-color-blue-filled)" />
        <Box>
          <Text fz="xl" fw={800} c="white">All Folders</Text>
          <Text fz="sm" c="dimmed">{projects.length} folders</Text>
        </Box>
      </Flex>

      {projects.length === 0 ? (
        <Center h={300}><Loader color="blue" type="bars" /></Center>
      ) : (
        /* @ts-expect-error */
        <Grid gutter="lg">
          {projects.map(p => (
            <Grid.Col key={p.id} span={{ base: 12, sm: 6, lg: 4, xl: 3 }}>
              <FolderCard
                project={p}
                onClick={() => { markAsRecent(p.id); setSelected(p); }}
                onToggleFavourite={(e) => { e.stopPropagation(); toggleFavourite(p.id); }}
              />
            </Grid.Col>
          ))}
        </Grid>
      )}

      {selected && (
        <ProjectDetailModal
          project={selected}
          onClose={() => setSelected(null)}
          onUpdate={setSelected}
        />
      )}

      <Modal
        opened={isAddDocumentOpen}
        onClose={() => setIsAddDocumentOpen(false)}
        title={<Text fw={800} fz="lg" c="white">Thêm tài liệu mới</Text>}
        centered
        styles={{
          content: { backgroundColor: '#1A1B1E', border: '1px solid #2C2E33' },
          header: { backgroundColor: '#1A1B1E' }
        }}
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