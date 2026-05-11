"use client";

import { useState } from 'react';
import { Container, Grid, Center, Text, Flex, Box } from '@mantine/core';
import { IconStarFilled } from '@tabler/icons-react';
import { useProjectStore, Project } from '@/store/useProjectStore';
import FolderCard from '@/components/FolderCard';
import ProjectDetailModal from '@/components/ProjectDetailModal';

export default function FavouritePage() {
  const { projects, toggleFavourite, markAsRecent } = useProjectStore();
  const [selected, setSelected] = useState<Project | null>(null);

  const favourites = projects.filter(p => p.isFavourite);

  return (
    <Container fluid px={0} pb={40} pt={{ base: 80, md: 100 }}>
      <Flex align="center" gap="xs" mb="xl">
        <IconStarFilled size={24} color="var(--mantine-color-yellow-filled)" />
        <Box>
          <Text fz="xl" fw={800} c="white">Favourites</Text>
          <Text fz="sm" c="dimmed">{favourites.length} starred folders</Text>
        </Box>
      </Flex>

      {favourites.length === 0 ? (
        <Center h={300}>
          <Text c="dimmed">Chưa có folder nào được đánh dấu sao.</Text>
        </Center>
      ) : (
        /* @ts-ignore */
        <Grid gutter="lg">
          {favourites.map(p => (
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