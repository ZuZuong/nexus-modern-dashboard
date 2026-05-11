"use client";

import { Paper, Box, Image, Text, Flex, Avatar, ActionIcon } from '@mantine/core';
import { IconStar, IconStarFilled } from '@tabler/icons-react';
import { Project } from '@/store/useProjectStore';

interface Props {
  project: Project;
  meta?: { count: number; size: string };
  onClick: () => void;
  onToggleFavourite: (e: React.MouseEvent) => void;
}

// Seed ổn định theo id — không random mỗi lần render
const stableMeta = (id: number | string) => {
  const seed = typeof id === 'number' ? id : id.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return {
    count: 8 + (seed % 193),
    size: `${((seed % 900) + 50)}MB`,
  };
};

export default function FolderCard({ project, meta, onClick, onToggleFavourite }: Props) {
  const m = meta ?? stableMeta(project.id);

  return (
    <Paper
      bg="#1A1B1E"
      radius="md"
      style={{
        border: '1px solid #2C2E33',
        cursor: 'pointer',
        overflow: 'hidden',
        transition: 'border-color 0.2s, transform 0.2s',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = '#4C4F55';
        e.currentTarget.style.transform = 'translateY(-3px)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = '#2C2E33';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
      onClick={onClick}
    >
      {/* Thumbnail */}
      <Box style={{ position: 'relative', height: 180, overflow: 'hidden' }}>
        <Image src={project.image} alt={project.title} w="100%" h="100%" fit="cover" />

        {/* Star */}
        <ActionIcon
          pos="absolute" top={10} left={10}
          variant="transparent"
          onClick={e => { e.stopPropagation(); onToggleFavourite(e); }}
        >
          {project.isFavourite
            ? <IconStarFilled size={18} color="#fab005" />
            : <IconStar size={18} color="white" />}
        </ActionIcon>

        {/* Đã xóa nút 3 chấm ở đây để biến trang này thành View Only */}
      </Box>

      {/* Footer */}
      <Box px={14} py={12}>
        <Text fz="sm" fw={700} c="white" lineClamp={1} mb={6}>
          {project.title}
        </Text>
        <Flex align="center" justify="space-between">
          <Text fz="xs" c="dimmed">{m.count} images &nbsp;|&nbsp; {m.size}</Text>

          <Avatar.Group spacing={6}>
            {project.members.slice(0, 3).map(mem => (
              <Avatar key={mem.id} src={mem.avatar} size={22} radius="xl" />
            ))}
            {project.members.length > 3 && (
              <Avatar size={22} radius="xl" bg="#2C2E33">
                <Text fz={9} c="dimmed" fw={700}>+{project.members.length - 3}</Text>
              </Avatar>
            )}
          </Avatar.Group>
        </Flex>
      </Box>
    </Paper>
  );
}