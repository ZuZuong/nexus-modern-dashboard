"use client";

import { useState } from 'react';
import { 
  Container, Grid, Paper, Text, Flex, ActionIcon, TextInput, Button, 
  Image, Avatar, Box, Badge, Progress, Modal, Stack, Checkbox, 
  Group, FileInput, Menu 
} from '@mantine/core';
import { 
  IconPlus, IconStar, IconStarFilled, IconCheck, 
  IconUpload, IconTrash, IconX, IconUsers, IconDotsVertical, IconEdit 
} from '@tabler/icons-react';
import { useProjectStore, Project, Task, Member } from '@/store/useProjectStore';

export default function ProjectsPage() {
  // LẤY isCreateModalOpen VÀ setIsCreateModalOpen TỪ ZUSTAND STORE
  const { 
    projects, addProject, editProject, deleteProject, markAsRecent, 
    toggleFavourite, toggleTask, isCreateModalOpen, setIsCreateModalOpen 
  } = useProjectStore();
  
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null); 

  const [newTitle, setNewTitle] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [taskInp, setTaskInp] = useState('');
  const [memInp, setMemInp] = useState('');

  const toBase64 = (file: File) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
  });

  const handleCreateClick = () => {
    setEditingProject(null);
    setNewTitle('');
    setTasks([]);
    setMembers([{ id: 'me', name: 'Shin Thant', avatar: 'https://i.pravatar.cc/150?u=me' }]);
    setImageFile(null);
    setIsCreateModalOpen(true); // BẬT BẰNG ZUSTAND
  };

  const handleEditClick = (p: Project) => {
    setEditingProject(p);
    setNewTitle(p.title);
    setTasks(p.tasks);
    setMembers(p.members);
    setImageFile(null);
    setIsCreateModalOpen(true); // BẬT BẰNG ZUSTAND
  };

  const handleAddTask = () => {
    if (taskInp.trim()) {
      setTasks([...tasks, { id: Date.now().toString(), title: taskInp, isCompleted: false }]);
      setTaskInp('');
    }
  };

  const handleAddMember = () => {
    if (memInp.trim()) {
      setMembers([...members, { id: memInp, name: `User ${memInp}`, avatar: `https://i.pravatar.cc/150?u=${memInp}` }]);
      setMemInp('');
    }
  };

  const removeTask = (id: string) => setTasks(tasks.filter(t => t.id !== id));
  const removeMember = (id: string) => setMembers(members.filter(m => m.id !== id));

  const handleSubmit = async () => {
    let finalImage = editingProject?.image || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1000";
    if (imageFile) finalImage = await toBase64(imageFile);

    const projectData = { title: newTitle || "Untitled Project", image: finalImage, tasks, members };

    if (editingProject) {
      editProject(editingProject.id, projectData);
    } else {
      addProject({ id: Date.now(), ...projectData, category: 'Web Application', progress: 0, status: "In Progress" });
    }
    
    setIsCreateModalOpen(false); // ĐÓNG BẰNG ZUSTAND
  };

  return (
    <Container fluid px={0} pb={80} pt={{ base: 80, md: 100 }}>
      <Flex justify="space-between" align="center" mb={40}>
        <Box>
          <Text fz={32} fw={900} lts={-1} c="white">My Projects</Text>
          <Text fz="sm" c="dimmed">Quản lý dự án chuyên nghiệp với dữ liệu thời gian thực.</Text>
        </Box>
        <Button 
          variant="filled" color="blue" radius="md" size="md"
          leftSection={<IconPlus size={20}/>} onClick={handleCreateClick}
          style={{ boxShadow: '0 4px 15px rgba(34, 139, 230, 0.3)' }}
        >
          Create Project
        </Button>
      </Flex>

      {/* @ts-ignore */}
      <Grid gutter="xl">
        {projects.slice(0, 9).map((p) => (
          <Grid.Col key={p.id} span={{ base: 12, md: 6, lg: 4 }}>
            <Paper 
              p="md" radius="lg" bg="#1A1B1E" pos="relative"
              style={{ border: '1px solid #2C2E33', cursor: 'pointer', transition: 'all 0.3s ease' }}
              onClick={() => { markAsRecent(p.id); setSelectedProject(p); }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = '#444'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = '#2C2E33'}
            >
              
              <Menu shadow="md" width={160} position="bottom-end" withinPortal>
                <Menu.Target>
                  <ActionIcon 
                    pos="absolute" top={16} right={16} style={{ zIndex: 10 }}
                    variant="filled" color="rgba(0,0,0,0.5)" radius="xl" size="md"
                    onClick={(e) => e.stopPropagation()} 
                  >
                    <IconDotsVertical size={16} color="white" />
                  </ActionIcon>
                </Menu.Target>
                <Menu.Dropdown bg="#1A1B1E" style={{ border: '1px solid #2C2E33' }}>
                  <Menu.Item leftSection={<IconEdit size={14} />} c="white" onClick={(e) => { e.stopPropagation(); handleEditClick(p); }}>Sửa dự án</Menu.Item>
                  <Menu.Divider color="#2C2E33" />
                  <Menu.Item leftSection={<IconTrash size={14} />} color="red" onClick={(e) => { e.stopPropagation(); deleteProject(p.id); }}>Xóa dự án</Menu.Item>
                </Menu.Dropdown>
              </Menu>

              <Box h={180} pos="relative" style={{ borderRadius: 12, overflow: 'hidden' }} mb="md">
                <Image src={p.image} h="100%" fit="cover" />
                <ActionIcon pos="absolute" top={10} left={10} variant="filled" color="dark" radius="xl" onClick={(e) => { e.stopPropagation(); toggleFavourite(p.id); }}>
                  {p.isFavourite ? <IconStarFilled size={18} color="gold" /> : <IconStar size={18} color="white" />}
                </ActionIcon>
              </Box>
              
              <Text fw={700} fz="lg" c="white" lineClamp={1}>{p.title}</Text>
              <Group justify="space-between" mt="xs" mb={5}>
                <Text fz="xs" c="dimmed" fw={600}>Tiến độ: {p.progress}%</Text>
                <Badge variant="light" size="xs">{p.status}</Badge>
              </Group>
              <Progress value={p.progress} size="sm" radius="xl" color="blue" />
              
              <Flex justify="space-between" align="center" mt="lg">
                <Avatar.Group spacing="sm">
                  {p.members.slice(0,3).map(m => <Avatar key={m.id} src={m.avatar} size="sm" radius="xl" />)}
                  {p.members.length > 3 && <Avatar size="sm" radius="xl">+{p.members.length - 3}</Avatar>}
                </Avatar.Group>
                <IconCheck size={18} color="#40C057" />
              </Flex>
            </Paper>
          </Grid.Col>
        ))}
      </Grid>

      {/* LẮNG NGHE TÍN HIỆU ZUSTAND BẰNG isCreateModalOpen */}
      <Modal 
        opened={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} 
        title={<Text fw={800} fz="lg">{editingProject ? "Chỉnh sửa dự án" : "Khởi tạo dự án mới"}</Text>} 
        centered size="lg"
        styles={{ content: { backgroundColor: '#1A1B1E', border: '1px solid #2C2E33' }, header: { backgroundColor: '#1A1B1E' } }}
      >
        <Stack gap="md">
          <TextInput label="Tên dự án" placeholder="Nhập tên dự án..." value={newTitle} onChange={e => setNewTitle(e.currentTarget.value)} styles={{ input: { backgroundColor: '#2C2E33', border: 'none' } }} />
          <FileInput label={editingProject ? "Cập nhật ảnh bìa (Bỏ trống để giữ ảnh cũ)" : "Ảnh dự án từ máy"} placeholder="Chọn ảnh (PNG, JPG)..." leftSection={<IconUpload size={16} />} value={imageFile} onChange={setImageFile} accept="image/*" styles={{ input: { backgroundColor: '#2C2E33', border: 'none' } }} />

          <Box>
            <Text fz="sm" fw={600} mb={5}>Nhiệm vụ (Tasks)</Text>
            <Flex gap="xs" mb={10}>
              <TextInput flex={1} placeholder="Thêm task mới..." value={taskInp} onChange={e => setTaskInp(e.currentTarget.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddTask()} styles={{ input: { backgroundColor: '#2C2E33', border: 'none' } }} />
              <Button onClick={handleAddTask} variant="light"><IconPlus size={18}/></Button>
            </Flex>
            <Stack gap={5}>
              {tasks.map(t => (
                <Paper key={t.id} p="xs" bg="#2C2E33" radius="sm">
                  <Flex justify="space-between" align="center">
                    <Text fz="xs" c="white">{t.title}</Text>
                    <ActionIcon size="sm" color="red" variant="subtle" onClick={() => removeTask(t.id)}><IconTrash size={14} /></ActionIcon>
                  </Flex>
                </Paper>
              ))}
            </Stack>
          </Box>

          <Box>
            <Text fz="sm" fw={600} mb={5}>Thành viên (Members)</Text>
            <Flex gap="xs" mb={10}>
              <TextInput flex={1} placeholder="Nhập ID thành viên..." value={memInp} onChange={e => setMemInp(e.currentTarget.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddMember()} styles={{ input: { backgroundColor: '#2C2E33', border: 'none' } }} />
              <Button onClick={handleAddMember} variant="light"><IconUsers size={18}/></Button>
            </Flex>
            <Flex wrap="wrap" gap="sm">
              {members.map(m => (
                <Box key={m.id} pos="relative">
                  <Avatar src={m.avatar} radius="xl" size="md" style={{ border: '2px solid #2C2E33' }} />
                  <ActionIcon pos="absolute" top={-5} right={-5} size="xs" color="red" radius="xl" variant="filled" onClick={() => removeMember(m.id)}><IconX size={10} /></ActionIcon>
                </Box>
              ))}
            </Flex>
          </Box>

          <Button fullWidth size="md" color="blue" mt="lg" onClick={handleSubmit}>
            {editingProject ? "Lưu thay đổi" : "Hoàn tất & Tạo dự án"}
          </Button>
        </Stack>
      </Modal>

      <Modal opened={!!selectedProject} onClose={() => setSelectedProject(null)} size="xl" padding={0} withCloseButton={false} centered styles={{ content: { backgroundColor: '#141517', border: '1px solid #2C2E33', borderRadius: 16 } }}>
        {selectedProject && (
          <Box>
             <Box h={280} pos="relative"><Image src={selectedProject.image} h="100%" fit="cover" /><Box pos="absolute" bottom={0} left={0} w="100%" p="xl" style={{ background: 'linear-gradient(transparent, #141517)' }}><Text fz={32} fw={900} c="white">{selectedProject.title}</Text></Box></Box>
             <Box p="xl">
                <Grid>
                  <Grid.Col span={8}>
                    <Text fw={700} c="white" mb="md">Nhiệm vụ dự án</Text>
                    <Stack gap="xs">
                      {selectedProject.tasks.map(t => (
                        <Paper key={t.id} p="sm" bg={t.isCompleted ? "#1A1B1E" : "#111111"} radius="md">
                           <Checkbox label={<Text c={t.isCompleted ? "dimmed" : "white"} td={t.isCompleted ? "line-through" : "none"}>{t.title}</Text>} checked={t.isCompleted} onChange={() => { toggleTask(selectedProject.id, t.id); setSelectedProject({...selectedProject, tasks: selectedProject.tasks.map(x => x.id === t.id ? {...x, isCompleted: !x.isCompleted} : x)}); }} />
                        </Paper>
                      ))}
                    </Stack>
                  </Grid.Col>
                  <Grid.Col span={4}>
                     <Text fw={700} c="white" mb="md">Thành viên</Text>
                     <Avatar.Group>{selectedProject.members.map(m => <Avatar key={m.id} src={m.avatar} radius="xl" />)}</Avatar.Group>
                  </Grid.Col>
                </Grid>
             </Box>
          </Box>
        )}
      </Modal>
    </Container>
  );
}