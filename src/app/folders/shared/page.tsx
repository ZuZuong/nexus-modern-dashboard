"use client";

import { useState } from 'react';
import { Container, Grid, Center, Text, Flex, Box } from '@mantine/core';
import { IconUsers } from '@tabler/icons-react';
import { useProjectStore, Project } from '@/store/useProjectStore';
import FolderCard from '@/components/FolderCard';
import ProjectDetailModal from '@/components/ProjectDetailModal';

export default function SharedPage() {
  const { projects, toggleFavourite, markAsRecent } = useProjectStore();
  const [selected, setSelected] = useState<Project | null>(null);

  // Shared = có nhiều hơn 1 member làm chung
  const shared = projects.filter(p => p.members.length > 1);

  return (
    <Container fluid px={0} pb={40} pt={{ base: 80, md: 100 }}>
      <Flex align="center" gap="xs" mb="xl">
        <IconUsers size={24} color="var(--mantine-color-teal-filled)" />
        <Box>
          <Text fz="xl" fw={800} c="white">Shared with me</Text>
          <Text fz="sm" c="dimmed">{shared.length} shared folders</Text>
        </Box>
      </Flex>

      {shared.length === 0 ? (
        <Center h={300}>
          <Text c="dimmed">Không có folder nào được chia sẻ.</Text>
        </Center>
      ) : (
        /* @ts-ignore */
        <Grid gutter="lg">
          {shared.map(p => (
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