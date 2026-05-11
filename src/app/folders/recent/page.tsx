"use client";

import { useState } from 'react';
import { Container, Grid, Center, Text, Flex, Box } from '@mantine/core';
import { IconClock } from '@tabler/icons-react';
import { useProjectStore, Project } from '@/store/useProjectStore';
import FolderCard from '@/components/FolderCard';
import ProjectDetailModal from '@/components/ProjectDetailModal';

export default function RecentPage() {
  const { projects, recentIds, toggleFavourite, markAsRecent } = useProjectStore();
  const [selected, setSelected] = useState<Project | null>(null);

  // Giữ đúng thứ tự click gần nhất lên đầu
  const recentProjects = recentIds
    .map(id => projects.find(p => p.id === id))
    .filter(Boolean) as Project[];

  return (
    <Container fluid px={0} pb={40} pt={{ base: 80, md: 100 }}>
      <Flex align="center" gap="xs" mb="xl">
        <IconClock size={24} color="var(--mantine-color-blue-filled)" />
        <Box>
          <Text fz="xl" fw={800} c="white">Recent Files</Text>
          <Text fz="sm" c="dimmed">{recentProjects.length} recently opened</Text>
        </Box>
      </Flex>

      {recentProjects.length === 0 ? (
        <Center h={300}>
          <Text c="dimmed">Chưa mở file nào. Click vào folder bất kỳ để bắt đầu.</Text>
        </Center>
      ) : (
        /* @ts-ignore */
        <Grid gutter="lg">
          {recentProjects.map(p => (
            <Grid.Col key={p.id} span={{ base: 12, sm: 6, lg: 4, xl: 3 }}>
              <FolderCard
                project={p}
                onClick={() => { markAsRecent(p.id); setSelected(p); }}
                onToggleFavourite={() => toggleFavourite(p.id)}
              />
            </Grid.Col>
          ))}
        </Grid>
      )}

      <ProjectDetailModal
        project={selected}
        onClose={() => setSelected(null)}
        onUpdate={setSelected}
      />
    </Container>
  );
}