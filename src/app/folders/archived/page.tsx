"use client";

import { useState } from 'react';
import { Container, Grid, Center, Text, Flex, Box } from '@mantine/core';
import { IconArchive } from '@tabler/icons-react'; // Đổi icon cho hợp với trang lưu trữ
import { useProjectStore, Project } from '@/store/useProjectStore';
import FolderCard from '@/components/FolderCard';
import ProjectDetailModal from '@/components/ProjectDetailModal';

export default function ArchivedPage() {
  const { projects, toggleFavourite, markAsRecent } = useProjectStore();
  const [selected, setSelected] = useState<Project | null>(null);

  // LOGIC CỐT LÕI: Chỉ lọc ra những dự án có tiến độ chính xác 100%
  // Nếu tiến độ thay đổi < 100%, React sẽ tự động render lại và loại nó ra khỏi danh sách này
  const archived = projects.filter(p => p.progress === 100);

  return (
    <Container fluid px={0} pb={40} pt={{ base: 80, md: 100 }}>
      {/* Header Trang */}
      <Flex align="center" gap="xs" mb="xl">
        <IconArchive size={24} color="var(--mantine-color-gray-5)" />
        <Box>
          <Text fz="xl" fw={800} c="white">Archived Projects</Text>
          <Text fz="sm" c="dimmed">{archived.length} dự án đã hoàn thành</Text>
        </Box>
      </Flex>

      {/* Hiển thị khi không có dự án nào đạt 100% */}
      {archived.length === 0 ? (
        <Center h={300}>
          <Text c="dimmed">Chưa có dự án nào hoàn thành 100% để lưu trữ.</Text>
        </Center>
      ) : (
        /* Grid hiển thị các folder */
        /* @ts-ignore */
        <Grid gutter="lg">
          {archived.map(p => (
            <Grid.Col key={p.id} span={{ base: 12, sm: 6, lg: 4, xl: 3 }}>
              <FolderCard
                project={p}
                onClick={() => { markAsRecent(p.id); setSelected(p); }}
                onToggleFavourite={(e) => {
                  e.stopPropagation();
                  toggleFavourite(p.id);
                }}
              />
            </Grid.Col>
          ))}
        </Grid>
      )}

      {/* Popup chi tiết dự án */}
      {/* Nếu bạn bỏ tick task trong popup này, dự án sẽ ngay lập tức biến mất khỏi nền phía sau */}
      <ProjectDetailModal
        project={selected}
        onClose={() => setSelected(null)}
        onUpdate={setSelected}
      />
    </Container>
  );
}