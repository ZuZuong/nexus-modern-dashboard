"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ActionIcon,
  Avatar,
  Box,
  Burger,
  Divider,
  Flex,
  Group,
  Text,
  TextInput,
  Paper,
  ScrollArea,
  UnstyledButton,
  Indicator,
} from "@mantine/core";
import { useClickOutside } from "@mantine/hooks"; 
// SỬ DỤNG TABLER ICONS ĐỂ ĐẢM BẢO HIỂN THỊ 100%
import { IconBell, IconSettings, IconSearch } from "@tabler/icons-react";

import classes from "./Header.module.css";
import { useProjectStore } from "@/store/useProjectStore";
import { useSearch } from "@/hooks/useSearch";

interface Props {
  opened: boolean;
  toggle: () => void;
}

const ProfileImage = "https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/avatars/avatar-1.png";

export default function Header({ opened, toggle }: Props) {
  const router = useRouter();
  const { projects, setActiveModalProject, markAsRecent } = useProjectStore();
  const { searchQuery, setSearchQuery, filteredData } = useSearch(projects, "title");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const clickOutsideRef = useClickOutside(() => setDropdownOpen(false));

  const handleSelectResult = (project: any) => {
    setDropdownOpen(false);
    setSearchQuery("");
    if (setActiveModalProject) setActiveModalProject(project);
    if (markAsRecent) markAsRecent(project.id);
    router.push("/folders/all"); 
  };

  return (
    <Flex h="100%" w="100%" direction="column" align="center" justify="center">
      <Group className={classes.wrapper} px="md" w="100%" h="100%">
        
        {/* CỤM TRÁI: Welcome back */}
        <Flex align="center" gap={10}>
          <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />
          <Text visibleFrom="md" className={classes.title} fz={24} fw={800} c="white">
            Welcome back
          </Text>
        </Flex>

        {/* CỤM PHẢI: Search -> Avatar -> Icons */}
        <Flex align="center" gap={24}>
          
          {/* Ô TÌM KIẾM - Đã thêm IconSearch nét mảnh chuẩn mẫu */}
          <Box pos="relative" visibleFrom="md" ref={clickOutsideRef}>
            <TextInput
              radius="md"
              w={260}
              leftSection={<IconSearch size={18} stroke={1.5} color="var(--mantine-color-gray-6)" />}
              placeholder="Search"
              classNames={{ input: classes.searchInput }}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.currentTarget.value);
                setDropdownOpen(true);
              }}
              onFocus={() => setDropdownOpen(true)}
              styles={{
                input: {
                  backgroundColor: '#111111',
                  border: '1px solid #2C2E33',
                  color: 'white',
                  height: '40px'
                }
              }}
            />
            {dropdownOpen && searchQuery.trim().length > 0 && (
              <Paper
                pos="absolute" top={45} left={0} right={0}
                bg="#1A1B1E" shadow="xl"
                style={{ border: "1px solid #2C2E33", zIndex: 9999, overflow: "hidden" }}
              >
                <ScrollArea.Autosize mah={300} type="scroll">
                  {filteredData.length === 0 ? (
                    <Box p="sm"><Text fz="sm" c="dimmed" ta="center">Không tìm thấy kết quả</Text></Box>
                  ) : (
                    <Flex direction="column">
                      {filteredData.map((item) => (
                        <UnstyledButton
                          key={item.id} p="sm"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleSelectResult(item)}
                          style={{ borderBottom: "1px solid #2C2E33", transition: "background-color 0.2s" }}
                          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#2C2E33"}
                          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "transparent"}
                        >
                          <Text fz="sm" fw={600} c="white">{item.title}</Text>
                          <Text fz={10} c="dimmed">Progress: {item.progress}%</Text>
                        </UnstyledButton>
                      ))}
                    </Flex>
                  )}
                </ScrollArea.Autosize>
              </Paper>
            )}
          </Box>

          {/* AVATAR + USERNAME - Dùng Indicator cho chấm xanh chuẩn nhất */}
          <Flex align="center" gap={12}>
            <Indicator inline size={10} offset={4} position="bottom-end" color="green.4" withBorder>
              <Avatar size={34} src={ProfileImage} radius="xl" />
            </Indicator>
            <Text className={classes.username} lts={-0.4} fz={14} fw={700} c="white" visibleFrom="sm">
              Shin Thant
            </Text>
          </Flex>

          {/* CỤM 2 ICON CUỐI - Đã fix lỗi hiển thị trống */}
          <Flex align="center" gap={8}>
            <ActionIcon variant="subtle" color="gray" size={32} radius="xl">
              <IconBell size={20} stroke={1.5} />
            </ActionIcon>
            <ActionIcon variant="subtle" color="gray" size={32} radius="xl">
              <IconSettings size={20} stroke={1.5} />
            </ActionIcon>
          </Flex>
        </Flex>
      </Group>
      <Divider w="100%" color="#2C2E33" />
    </Flex>
  );
}