"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Container, Grid, Paper, Text, Flex, ActionIcon,
  UnstyledButton, Group, Image, Avatar, Box, Center, Loader, Badge
} from '@mantine/core';
import {
  IconPlus, IconFolderPlus, IconUserPlus, IconBuilding,
  IconDotsVertical, IconPhoto, IconDatabase
} from '@tabler/icons-react';
import { useProjectStore } from '@/store/useProjectStore';
import { useTeamStore } from '@/store/useTeamStore'; // <-- Thêm import Team Store

const quickActions = [
  { icon: IconPlus, label: "New document" },
  { icon: IconFolderPlus, label: "New project" },
  { icon: IconUserPlus, label: "New team" },
  { icon: IconBuilding, label: "New organization" },
];

const tabs = ["Recent", "Favourites", "Share", "External", "Achieved"];

// Fake metadata cho mỗi folder
const fakeFileMeta = (id: number | string) => ({
  count: Math.floor(Math.random() * 200) + 8,
  size: `${(Math.random() * 900 + 50).toFixed(0)}MB`,
});

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("Recent");
  const router = useRouter();

  // <-- Lấy thêm các hàm Set State cho Popup từ Store
  const { projects, fetchInitial, markAsRecent, setIsAddDocumentOpen, setIsCreateModalOpen } = useProjectStore();
  const { setIsCreateGroupOpen } = useTeamStore();

  useEffect(() => {
    if (projects.length === 0) fetchInitial();
  }, [projects.length, fetchInitial]);

  const displayProjects = projects.slice(0, 6);

  // <-- HÀM XỬ LÝ CLICK ĐIỀU HƯỚNG VÀ BẬT POPUP
  const handleQuickAction = (label: string) => {
    if (label === "New document") {
      setIsAddDocumentOpen(true);
      router.push('/all-files');
    } else if (label === "New project") {
      setIsCreateModalOpen(true);
      router.push('/projects');
    } else if (label === "New team") {
      setIsCreateGroupOpen(true);
      router.push('/team');
    }
    // Nút New organization tạm thời chưa có trang đích
  };

  return (
    <Container fluid px={0} pb={40} pt={{ base: 80, md: 100 }}>

      {/* --- QUICK ACTIONS --- */}
      <Flex gap="md" align="center" mb={40} wrap="wrap">
        {quickActions.map((action, index) => (
          <UnstyledButton key={index} onClick={() => handleQuickAction(action.label)}> {/* <-- Thêm onClick ở đây */}
            <Paper
              bg="#1A1B1E" p="md" radius="md" w={180} h={80}
              style={{
                border: '1px solid #2C2E33',
                display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                transition: 'border-color 0.2s',
              }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = '#4C4F55')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = '#2C2E33')}
            >
              <action.icon size={20} color="#868E96" />
              <Text fz="sm" fw={600} c="white">{action.label}</Text>
            </Paper>
          </UnstyledButton>
        ))}
        <ActionIcon size={36} variant="transparent" color="gray" ml="auto">
          <IconDotsVertical size={20} />
        </ActionIcon>
      </Flex>

      {/* --- TABS --- */}
      <Flex justify="space-between" align="center" mb="md">
        <Text fz="xl" fw={700} c="white">All folders</Text>
        <UnstyledButton onClick={() => router.push('/all-files')}>
          <Text fz="sm" c="dimmed" style={{ textDecoration: 'underline', cursor: 'pointer' }}>
            View all files →
          </Text>
        </UnstyledButton>
      </Flex>

      <Flex gap="sm" mb={30} wrap="wrap">
        {tabs.map((tab) => (
          <UnstyledButton
            key={tab}
            onClick={() => setActiveTab(tab)}
            bg={activeTab === tab ? "#2C2E33" : "transparent"}
            px={16} py={6}
            style={{ borderRadius: 20, transition: 'background-color 0.2s ease' }}
          >
            <Text fz="sm" fw={500} c={activeTab === tab ? "white" : "dimmed"}>{tab}</Text>
          </UnstyledButton>
        ))}
      </Flex>

      {/* --- FOLDER GRID --- */}
      {projects.length === 0 ? (
        <Center h={200}><Loader color="blue" type="bars" /></Center>
      ) : (
        /* @ts-ignore */
        <Grid gutter="lg">
          {displayProjects.map((p) => {
            const meta = fakeFileMeta(p.id);
            return (
              <Grid.Col key={p.id} span={{ base: 12, sm: 6, lg: 4 }}>
                <FolderCard
                  project={p}
                  meta={meta}
                  onClick={() => {
                    markAsRecent(p.id);
                    router.push('/all-files');
                  }}
                />
              </Grid.Col>
            );
          })}
        </Grid>
      )}
    </Container>
  );
}

// ─── Folder Card Component ────────────────────────────────────────────────────
function FolderCard({
  project,
  meta,
  onClick,
}: {
  project: any;
  meta: { count: number; size: string };
  onClick: () => void;
}) {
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
        <Image
          src={project.image}
          alt={project.title}
          w="100%" h="100%"
          fit="cover"
          style={{ display: 'block' }}
        />
        {/* Dots menu */}
        <ActionIcon
          pos="absolute" top={10} right={10}
          variant="filled"
          color="dark"
          size="sm"
          radius="sm"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
          onClick={e => e.stopPropagation()}
        >
          <IconDotsVertical size={14} color="white" />
        </ActionIcon>
      </Box>

      {/* Footer info */}
      <Box px={14} py={12}>
        <Text fz="sm" fw={700} c="white" lineClamp={1} mb={6}>
          {project.title}
        </Text>
        <Flex align="center" justify="space-between">
          {/* Count + size */}
          <Flex align="center" gap={6}>
            <IconPhoto size={13} color="#868E96" />
            <Text fz="xs" c="dimmed">{meta.count} images</Text>
            <Text fz="xs" c="dimmed">|</Text>
            <IconDatabase size={13} color="#868E96" />
            <Text fz="xs" c="dimmed">{meta.size}</Text>
          </Flex>

          {/* Member avatars */}
          <Avatar.Group spacing={6}>
            {project.members.slice(0, 3).map((m: any) => (
              <Avatar key={m.id} src={m.avatar} size={22} radius="xl" />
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