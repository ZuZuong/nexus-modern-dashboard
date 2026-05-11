"use client";

import { useMemo, useEffect } from 'react';
import {
  Badge,
  Collapse,
  Divider,
  Flex,
  Menu,
  ScrollArea,
  Stack,
  Text,
  UnstyledButton,
  rem,
  Box,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconFolder,
  IconMessageCircle,
  IconSelector,
  IconSettings,
  IconTrash,
  IconHexagonFilled,
  IconHome,
  IconFileDescription,
  IconCategory,
  IconUsers,
  IconPalette,
  IconExternalLink,
  IconHelp,
  IconMinus,
} from "@tabler/icons-react";
import classes from "./Navbar.module.css";
import { useThemeStore } from '@/store/useThemeStore';
import { useProjectStore } from "@/store/useProjectStore";

export default function Navbar() {
  return (
    <Stack h="100%" gap={20} px="md" py="lg">
      <Flex gap={8} w="100%" align="center">
        <IconHexagonFilled size={40} color="var(--mantine-color-blue-filled)" />
        <Menu shadow="md" width={200}>
          <Menu.Target>
            <UnstyledButton w="100%">
              <Flex w="100%" justify="space-between" align="start">
                <Flex direction="column" align="start" gap={2}>
                  <Text className={classes.team}>Untitled UI Team</Text>
                  <Text fz={10} fw={400} c="gray">
                    shinthantequi@gmail.com
                  </Text>
                </Flex>

                <IconSelector size={18} />
              </Flex>
            </UnstyledButton>
          </Menu.Target>

          <Menu.Dropdown>
            <Menu.Label>Application</Menu.Label>
            <Menu.Item
              leftSection={<IconSettings style={{ width: rem(14), height: rem(14) }} />}
            >
              Settings
            </Menu.Item>
            <Menu.Item
              leftSection={<IconMessageCircle style={{ width: rem(14), height: rem(14) }} />}
            >
              Messages
            </Menu.Item>
            <Menu.Divider />
            <Menu.Label>Danger zone</Menu.Label>
            <Menu.Item
              color="red"
              leftSection={<IconTrash style={{ width: rem(14), height: rem(14) }} />}
            >
              Delete my account
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Flex>

      <ScrollArea h="100%">
        <Flex h="100%" gap={4} direction="column" align="start">
          {navlinks.map((navlink) => {
            return navlink.files.length > 0 ? (
              <Folder key={navlink.id} {...navlink} />
            ) : (
              <Flex w="100%" direction="column" align="start" key={navlink.id}>
                <NavLink {...navlink} />
                {navlink.hasBorderBottom && <Divider my={10} w="100%" />}
              </Flex>
            )
          })}
        </Flex>
      </ScrollArea>

      <Flex w="100%" direction="column" align="start" gap={6}>
        {others.map((otherLink) => (
          <NavLink key={otherLink.id} {...otherLink} />
        ))}
      </Flex>
    </Stack>
  );
}

const NavLink = ({ title, icon: Icon, link }: NavLinkType) => {
  const pathname = usePathname();
  const openModal = useThemeStore((state) => state.openModal);

  if (title === "Appearance") {
    return (
      <UnstyledButton className={classes.navlink} onClick={openModal} w="100%">
        <Icon size={20} />
        <Text className={classes.title} lts={-0.5}>{title}</Text>
      </UnstyledButton>
    );
  }

  return (
    <Link 
      data-active={pathname === link} 
      className={classes.navlink} 
      href={link || "#"}
      style={{ textDecoration: 'none' }}
    >
      <Icon size={20} />
      <Text className={classes.title} lts={-0.5}>
        {title}
      </Text>
    </Link>
  );
}

const Folder = ({ title, icon: Icon, files }: NavLinkType) => {
  const [opened, { toggle }] = useDisclosure(true);
  
  const projects = useProjectStore(state => state.projects);
  const recentIds = useProjectStore(state => state.recentIds);

  // 1. TÍNH TOÁN SỐ LƯỢNG ARCHIVED (Progress = 100)
  // Dùng useMemo để tối ưu, chỉ tính lại khi projects thay đổi
  const archivedCount = useMemo(() => 
    projects.filter(p => p.progress === 100).length, 
  [projects]);

  // 2. BẮT SỰ KIỆN BẰNG useEffect TIÊU CHUẨN
  // An toàn, không lỗi, chạy mượt mà trên mọi version React
  useEffect(() => {
    console.log(`[Navbar] Số dự án Archived đã cập nhật thành: ${archivedCount}`);
    // Bạn có thể thêm các side-effect khác vào đây
  }, [archivedCount]);

  const getDynamicCount = (name: string) => {
    switch (name) {
      case "View all": return projects.length; 
      case "Recent": return recentIds.length; 
      case "Favourites": return projects.filter(p => p.isFavourite).length; 
      case "Shared": return projects.filter(p => p.members.length > 1).length; 
      case "Archived": return archivedCount; 
      default: return 0;
    }
  };

  return (
    <Flex direction="column" align="start" w="100%">
      <UnstyledButton h={36} style={{ justifyContent: "space-between" }} w="100%" className={classes.navlink} onClick={toggle}>
        <Flex align="center" gap={10}>
          <Icon size={20} />
          <Text className={classes.title} lts={-0.5}>{title}</Text>
        </Flex>
        {opened && <IconMinus size={16} />}
      </UnstyledButton>
      
      {opened && (
        <Box pl={30} w="100%">
          <Flex w="100%" py={14} direction="column" align="start" gap={10}>
            {files.map((file) => (
              <Link key={file.id} className={classes.subNavLink} href={file.link || "#"} style={{ textDecoration: 'none' }}>
                <Text lts={-0.5}>{file.name}</Text>
                <Badge radius={6} className={classes.noti} px={6}>
                  {getDynamicCount(file.name)}
                </Badge>
              </Link>
            ))}
          </Flex>
        </Box>
      )}
    </Flex>
  );
}

type NavLinkType = (typeof navlinks)[number];

const navlinks = [
  { id: 1, icon: IconHome, title: "Home", link: "/", files: [] },
  { id: 2, icon: IconFileDescription, title: "My projects", link: "/projects", files: [], hasBorderBottom: true },
  { id: 3, icon: IconFolder, title: "Folders", link: "#", files: [
      { id: 1, name: "View all", link: "/folders/all", noti: 0 },
      { id: 2, name: "Recent", link: "/folders/recent", noti: 0 },
      { id: 3, name: "Favourites", link: "/folders/favourite", noti: 0 },
      { id: 4, name: "Shared", link: "/folders/shared", noti: 0 },
      { id: 5, name: "Archived", link: "/folders/archived", noti: 0 }, 
    ],
  },
  { id: 4, icon: IconCategory, title: "All files", link: "/all-files", files: [] },
  { id: 5, icon: IconUsers, title: "Team Members", link: "/team", files: [] },
  { id: 6, icon: IconPalette, title: "Appearance", link: "/appearance", files: [], hasBorderBottom: true },
  { id: 7, icon: IconExternalLink, title: "Open in browser", link: "#", files: [] },
];

const others: NavLinkType[] = [
  { id: 11, title: "Support", link: "/support", files: [], icon: IconHelp },
  { id: 12, title: "Setting", link: "/settings", files: [], icon: IconSettings },
];