"use client";

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Container, Grid, Paper, Text, Flex, ActionIcon, Button, 
  Avatar, Box, Badge, Stack, ScrollArea, TextInput, Group, 
  Divider, Progress, UnstyledButton, Indicator, Center, Modal, Checkbox 
} from '@mantine/core';
import { 
  IconUserPlus, IconSearch, IconCheck, IconExternalLink, 
  IconSend, IconBrandWechat, IconDotsVertical, IconPlus, IconX 
} from '@tabler/icons-react';
import { useTeamStore, Message } from '@/store/useTeamStore';
import { useProjectStore } from '@/store/useProjectStore';

type ActiveChatTarget = { id: string; name: string; avatar: string; type: 'group' | 'friend'; members?: number };

// --- Component phụ: Tìm kiếm bạn bè ---
const FriendSearchBox = ({ onAddRequest, sentRequests }: { onAddRequest: (id: string) => void, sentRequests: string[] }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{id: string, name: string, avatar: string}[]>([]);

  const handleSearch = () => {
    if (query.trim() && !results.find(r => r.id === query)) {
      const newUser = { id: query, name: `Dev ${query.toUpperCase()}`, avatar: `https://i.pravatar.cc/150?u=${query}` };
      setResults([newUser, ...results]);
      setQuery('');
    }
  };

  const removeResult = (id: string) => setResults(results.filter(r => r.id !== id));

  return (
    <Box mb="md">
      <TextInput 
        placeholder="Tìm ID..." leftSection={<IconSearch size={14} />}
        value={query} onChange={e => setQuery(e.currentTarget.value)} 
        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
        styles={{ input: { backgroundColor: '#111111', border: 'none', color: 'white', fontSize: '12px' } }} 
        mb={results.length > 0 ? "xs" : 0}
      />
      <Stack gap={5}>
        {results.map(user => (
          <Paper key={user.id} p="xs" bg="#2C2E33" radius="md">
            <Flex justify="space-between" align="center">
              <Group gap={8}>
                <Avatar src={user.avatar} size="xs" radius="xl" />
                <Text fz={11} fw={700} c="white" lineClamp={1}>{user.name}</Text>
              </Group>
              <Group gap={4}>
                <ActionIcon size="xs" variant="subtle" color="blue" onClick={() => onAddRequest(user.id)} disabled={sentRequests.includes(user.id)}>
                  {sentRequests.includes(user.id) ? <IconCheck size={10}/> : <IconUserPlus size={10}/>}
                </ActionIcon>
                <ActionIcon size="xs" variant="subtle" color="red" onClick={() => removeResult(user.id)}><IconX size={10} /></ActionIcon>
              </Group>
            </Flex>
          </Paper>
        ))}
      </Stack>
    </Box>
  );
};

// --- Component phụ: Ô nhập tin nhắn ---
const ChatInputBox = ({ onSend }: { onSend: (text: string) => void }) => {
  const [text, setText] = useState('');
  const handleSend = () => { if (text.trim()) { onSend(text); setText(''); } };
  return (
    <Box p="md" style={{ borderTop: '1px solid #2C2E33' }}>
      <TextInput 
        placeholder="Nhập tin nhắn..." value={text} onChange={e => setText(e.currentTarget.value)} 
        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        styles={{ input: { backgroundColor: '#111111', border: 'none', color: 'white' } }}
        rightSection={<ActionIcon color="blue" variant="filled" onClick={handleSend}><IconSend size={18} /></ActionIcon>}
      />
    </Box>
  );
};

export default function TeamMembersPage() {
  const router = useRouter();
  const { 
    friends, chatGroups, sentRequests, chatHistory, sendRequest, 
    sendMessage, markAsRead, createGroup, isCreateGroupOpen, setIsCreateGroupOpen 
  } = useTeamStore();

  const { projects, setActiveModalProject } = useProjectStore();
  
  const [activeChat, setActiveChat] = useState<ActiveChatTarget | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedFriends, setSelectedFriends] = useState<string[]>([]);

  const CHAT_STORAGE_KEY = 'nexus_active_chat_session';

  // ================= LOGIC GHI NHỚ CUỘC TRÒ CHUYỆN =================

  // 1. Khôi phục lại Chat khi reload trang
  useEffect(() => {
    const savedSession = localStorage.getItem(CHAT_STORAGE_KEY);
    
    if (savedSession && (friends.length > 0 || chatGroups.length > 0)) {
      try {
        const { id, type } = JSON.parse(savedSession);
        
        if (type === 'group') {
          const target = chatGroups.find(g => g.id === id);
          if (target) setActiveChat({ ...target, type: 'group' });
        } else {
          const target = friends.find(f => f.id === id);
          if (target) setActiveChat({ id: target.id, name: target.name, avatar: target.avatar, type: 'friend' });
        }
      } catch (e) {
        console.error("Lỗi khôi phục session chat:", e);
      }
    }
  }, [friends, chatGroups]);

  // 2. Hàm mở chat: Vừa mở vừa lưu vào localStorage
  const handleOpenChat = (target: ActiveChatTarget) => {
    setActiveChat(target); 
    markAsRead(target.id, target.type);
    
    // Lưu lại thông tin ID và Type
    localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify({ id: target.id, type: target.type }));
  };

  // ==============================================================

  const currentMessages = (activeChat ? (chatHistory[activeChat.id] || []) : []) as Message[];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [activeChat, chatHistory]);

  const handleCreateGroupSubmit = () => {
    if (!newGroupName.trim()) return;
    const newId = `g_${Date.now()}`;
    const newGroup = {
      id: newId,
      name: newGroupName, lastMsg: 'Nhóm mới', members: selectedFriends.length + 1,
      avatar: `https://i.pravatar.cc/150?u=${newId}`, unread: 0
    };
    createGroup(newGroup);
    setIsCreateGroupOpen(false);
    setNewGroupName(''); setSelectedFriends([]);
    handleOpenChat({ ...newGroup, type: 'group' });
  };

  const groupProjects = projects.filter(p => p.members.length > 1);
  const COLUMN_HEIGHT = 'calc(100vh - 140px)';

  return (
    <Container fluid px="md" pb="md" pt={{ base: 80, md: 100 }} h="100vh" style={{ overflow: 'hidden' }}>
      {/* @ts-ignore */}
      <Grid gutter="md">
        
        {/* Cột 1: Contacts */}
        <Grid.Col span={{ base: 12, lg: 2 }}>
          <Paper radius="lg" bg="#1A1B1E" style={{ border: '1px solid #2C2E33', height: COLUMN_HEIGHT, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <Box p="sm" style={{ borderBottom: '1px solid #2C2E33' }}>
              <Flex justify="space-between" align="center" mb="sm">
                <Text fz={10} fw={800} c="white" lts={0.5}>CONTACTS</Text>
                <ActionIcon variant="subtle" color="blue" size="xs" onClick={() => setIsCreateGroupOpen(true)}><IconPlus size={14} /></ActionIcon>
              </Flex>
              <FriendSearchBox onAddRequest={sendRequest} sentRequests={sentRequests} />
            </Box>
            <ScrollArea style={{ flex: 1 }} p="xs" offsetScrollbars>
              <Stack gap="lg">
                <Box>
                  <Text fz={9} fw={700} c="dimmed" lts={1} mb={8}>NHÓM</Text>
                  <Stack gap={2}>
                    {chatGroups.map(group => (
                      <UnstyledButton key={group.id} onClick={() => handleOpenChat({ ...group, type: 'group' })} style={{ padding: '8px', borderRadius: '8px', background: activeChat?.id === group.id ? '#2C2E33' : 'transparent' }}>
                        <Flex gap="xs" align="center">
                          <Indicator color="red" size={10} label={group.unread} disabled={group.unread === 0}><Avatar src={group.avatar} radius="md" size="sm" /></Indicator>
                          <Box style={{ flex: 1, overflow: 'hidden' }}><Text fz={12} fw={700} c="white" lineClamp={1}>{group.name}</Text></Box>
                        </Flex>
                      </UnstyledButton>
                    ))}
                  </Stack>
                </Box>
                <Box pb="xl">
                  <Text fz={9} fw={700} c="dimmed" lts={1} mb={8}>BẠN BÈ</Text>
                  <Stack gap={2}>
                    {friends.map(friend => (
                      <UnstyledButton key={friend.id} onClick={() => handleOpenChat({ id: friend.id, name: friend.name, avatar: friend.avatar, type: 'friend' })} style={{ padding: '8px', borderRadius: '8px', background: activeChat?.id === friend.id ? '#2C2E33' : 'transparent' }}>
                        <Flex gap="xs" align="center">
                          <Indicator color="green" offset={2} size={8} disabled={friend.status === 'offline'}><Avatar src={friend.avatar} radius="xl" size="sm" /></Indicator>
                          <Box style={{ flex: 1, overflow: 'hidden' }}><Text fz={12} fw={700} c="white" lineClamp={1}>{friend.name}</Text></Box>
                        </Flex>
                      </UnstyledButton>
                    ))}
                  </Stack>
                </Box>
              </Stack>
            </ScrollArea>
          </Paper>
        </Grid.Col>

        {/* Cột 2: Chat Main */}
        <Grid.Col span={{ base: 12, lg: 7 }}>
          <Paper radius="lg" bg="#1A1B1E" style={{ border: '1px solid #2C2E33', height: COLUMN_HEIGHT, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            {!activeChat ? (
              <Center h="100%" style={{ flexDirection: 'column' }}><IconBrandWechat size={80} color="#2C2E33" /><Text fw={700} fz="lg" c="dimmed" mt="md">Chọn một cuộc hội thoại</Text></Center>
            ) : (
              <>
                <Group p="md" justify="space-between" style={{ borderBottom: '1px solid #2C2E33' }}>
                  <Group wrap="nowrap"><Avatar src={activeChat.avatar} radius={activeChat.type === 'group' ? 'md' : 'xl'} /><Box><Text fw={700} c="white" fz="md">{activeChat.name}</Text><Text fz="xs" c="dimmed">{activeChat.type === 'group' ? `${activeChat.members} thành viên` : 'Online'}</Text></Box></Group>
                  <ActionIcon variant="subtle" color="gray"><IconDotsVertical size={20}/></ActionIcon>
                </Group>
                <ScrollArea viewportRef={scrollRef} style={{ flex: 1 }} p="xl" offsetScrollbars>
                  <Stack gap="md">
                    {currentMessages.map((msg) => (
                      <Group key={msg.id} align="flex-end" justify={msg.senderId === 'me' ? 'flex-end' : 'flex-start'} wrap="nowrap">
                        {msg.senderId !== 'me' && <Avatar size="sm" src={activeChat.avatar} radius="xl" />}
                        <Paper p="sm" radius="lg" bg={msg.senderId === 'me' ? 'blue' : '#2C2E33'} style={{ maxWidth: '70%' }}><Text fz="sm" c="white" style={{ wordBreak: 'break-word' }}>{msg.text}</Text></Paper>
                      </Group>
                    ))}
                  </Stack>
                </ScrollArea>
                <ChatInputBox onSend={(text) => sendMessage(activeChat.id, text, activeChat.type)} />
              </>
            )}
          </Paper>
        </Grid.Col>

        {/* Cột 3: Shared Projects */}
        <Grid.Col span={{ base: 12, lg: 3 }}>
          <Paper radius="lg" bg="#1A1B1E" style={{ border: '1px solid #2C2E33', height: COLUMN_HEIGHT, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <Box p="md" style={{ borderBottom: '1px solid #2C2E33' }}><Text fz="sm" fw={800} c="white">SHARED PROJECTS</Text></Box>
            <ScrollArea style={{ flex: 1 }} p="md" offsetScrollbars>
              <Stack gap="md">
                {groupProjects.map(p => (
                  <Paper key={p.id} p="md" bg="#111111" radius="md" style={{ border: '1px solid #2C2E33' }}>
                    <Text fz="sm" fw={700} c="white" mb={4} lineClamp={1}>{p.title}</Text>
                    <Progress value={p.progress} size="xs" mb={8} color="blue" />
                    <Flex justify="space-between" align="center">
                      <Avatar.Group spacing="xs">
                        {p.members.slice(0, 3).map(m => <Avatar key={m.id} src={m.avatar} size="xs" radius="xl" />)}
                      </Avatar.Group>
                      <ActionIcon
                        variant="light" color="blue" size="sm"
                        onClick={() => {
                          setActiveModalProject(p);
                          router.push('/folders/all');
                        }}
                      >
                        <IconExternalLink size={14} />
                      </ActionIcon>
                    </Flex>
                  </Paper>
                ))}
              </Stack>
            </ScrollArea>
          </Paper>
        </Grid.Col>
      </Grid>

      {/* MODAL TẠO NHÓM */}
      <Modal opened={isCreateGroupOpen} onClose={() => setIsCreateGroupOpen(false)} title={<Text fw={800} fz="lg" c="white">Tạo nhóm chat</Text>} centered styles={{ content: { backgroundColor: '#1A1B1E', border: '1px solid #2C2E33' }, header: { backgroundColor: '#1A1B1E' } }}>
        <Stack gap="md">
          <TextInput label="Tên nhóm" placeholder="VD: Team Frontend..." value={newGroupName} onChange={e => setNewGroupName(e.currentTarget.value)} styles={{ input: { backgroundColor: '#111111', border: 'none', color: 'white' } }} />
          <Box>
            <Text fz="sm" fw={600} c="#ccc" mb="sm">Thành viên ({selectedFriends.length})</Text>
            <ScrollArea h={60} mb="xs"><Group gap="xs" wrap="nowrap">{selectedFriends.map(fid => <Avatar key={fid} src={friends.find(x => x.id === fid)?.avatar} radius="xl" size="sm" />)}</Group></ScrollArea>
            <Divider color="#2C2E33" mb="sm" />
            <ScrollArea h={180} offsetScrollbars>
              <Stack gap="xs">
                {friends.map(f => (
                  <Paper key={f.id} p="xs" bg="#2C2E33" radius="md">
                    <Checkbox label={<Group gap="xs"><Avatar src={f.avatar} size="sm" radius="xl" /><Text c="white" fz="sm">{f.name}</Text></Group>} checked={selectedFriends.includes(f.id)} onChange={(e) => { e.currentTarget.checked ? setSelectedFriends([...selectedFriends, f.id]) : setSelectedFriends(selectedFriends.filter(id => id !== f.id)) }} color="blue" />
                  </Paper>
                ))}
              </Stack>
            </ScrollArea>
          </Box>
          <Button fullWidth color="blue" mt="lg" onClick={handleCreateGroupSubmit} disabled={!newGroupName.trim()}>Tạo nhóm</Button>
        </Stack>
      </Modal>
    </Container>
  );
}