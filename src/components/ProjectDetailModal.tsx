"use client";

import { useState, useEffect } from 'react';
import {
  Modal, Box, Image, Text, Badge, Group, Progress,
  Avatar, Divider, Stack, Paper, Checkbox
} from '@mantine/core';
import { IconCheck } from '@tabler/icons-react';
import { useProjectStore, Project } from '@/store/useProjectStore';

interface Props {
  project: Project | null;
  onClose: () => void;
  onUpdate: (p: Project) => void;
}

export default function ProjectDetailModal({ project: initialProject, onClose, onUpdate }: Props) {
  const { toggleTask, projects } = useProjectStore();
  
  // Lấy dữ liệu "live" từ store dựa trên ID để tránh lỗi dùng bản cũ từ search
  const project = projects.find(p => p.id === initialProject?.id) || initialProject;

  // State cục bộ để hiển thị tick ngay lập tức (0.1s)
  const [localTasks, setLocalTasks] = useState(project?.tasks || []);

  // Đồng bộ lại localTasks khi project thay đổi (ví dụ khi mở modal mới)
  useEffect(() => {
    if (project) {
      setLocalTasks(project.tasks);
    }
  }, [project]);

  if (!project) return null;

  const handleToggle = (taskId: string) => {
    // 1. CẬP NHẬT NGAY LẬP TỨC TRÊN UI (Optimistic Update)
    const newTasks = localTasks.map(t => 
      t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t
    );
    setLocalTasks(newTasks);

    // 2. CHẠY NGẦM CẬP NHẬT STORE
    setTimeout(() => {
      toggleTask(project.id, taskId);
      const updated = useProjectStore.getState().projects.find(x => x.id === project.id);
      if (updated) onUpdate(updated);
    }, 0);
  };

  return (
    <Modal
      opened={!!project}
      onClose={onClose}
      size="xl"
      padding={0}
      withCloseButton={false}
      centered
      styles={{ content: { backgroundColor: '#1A1B1E', overflow: 'hidden' } }}
    >
      <Box>
        {/* Hero image */}
        <Box h={250} style={{ position: 'relative' }}>
          <Image src={project.image} w="100%" h="100%" fit="cover" />
          <Box
            pos="absolute" bottom={0} left={0} w="100%" p="xl"
            style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)' }}
          >
            <Text fz={32} fw={800} c="white">{project.title}</Text>
            <Badge color="blue">{project.status}</Badge>
          </Box>
        </Box>

        <Box p="xl">
          {/* Progress + members */}
          <Group justify="space-between" align="center" mb="xl">
            <Box w="60%">
              <Text fz="sm" c="dimmed">Tiến độ dự án</Text>
              {/* Progress vẫn lấy từ project gốc để đảm bảo tính toán chuẩn */}
              <Progress value={project.progress} size="xl" radius="xl" color="blue" mt={5} />
              <Text fz="xs" c="white" mt={5}>{project.progress}% Hoàn thành</Text>
            </Box>
            <Avatar.Group>
              {project.members.map(m => (
                <Avatar key={m.id} src={m.avatar} radius="xl" />
              ))}
            </Avatar.Group>
          </Group>

          <Divider color="#2C2E33" mb="xl" />

          <Text fz="lg" fw={700} c="white" mb="md">Danh sách Tasks</Text>
          <Stack gap="sm">
            {localTasks.map(task => (
              <Paper 
                key={task.id} 
                bg={task.isCompleted ? '#2C2E33' : '#111111'} 
                p="sm" 
                radius="md"
                style={{ transition: 'background-color 0.1s ease' }}
              >
                <Checkbox
                  label={
                    <Text
                      c={task.isCompleted ? 'dimmed' : 'white'}
                      td={task.isCompleted ? 'line-through' : 'none'}
                      style={{ transition: 'all 0.1s ease' }}
                    >
                      {task.title}
                    </Text>
                  }
                  checked={task.isCompleted}
                  color="blue"
                  icon={IconCheck}
                  onChange={() => handleToggle(task.id)}
                />
              </Paper>
            ))}
            {localTasks.length === 0 && (
              <Text fz="sm" c="dimmed" ta="center" py="xl">Chưa có task nào được giao.</Text>
            )}
          </Stack>
        </Box>
      </Box>
    </Modal>
  );
}