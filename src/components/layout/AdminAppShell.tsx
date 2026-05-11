"use client";

import { AppShell, ScrollArea } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import Header from "./Header";
import Navbar from "./Navbar";
import classes from "./App.module.css";
import { useProjectStore, Project } from "@/store/useProjectStore";
import ProjectDetailModal from "@/components/ProjectDetailModal"; 

export default function AdminAppShell({ children }: { children: React.ReactNode }) {
  const [opened, { toggle }] = useDisclosure();
  const { activeModalProject, setActiveModalProject } = useProjectStore();

  return (
    <>
      <AppShell
        classNames={{
          root: classes.root,
          navbar: classes.navbar,
          header: classes.header,
          main: classes.main,
        }}
        header={{ height: 70 }}
        navbar={{ width: 280, breakpoint: "sm", collapsed: { mobile: !opened } }}
        zIndex={100}
      >
        <AppShell.Header style={{ zIndex: 9999 }}>
          <Header opened={opened} toggle={toggle} />
        </AppShell.Header>
        
        <AppShell.Navbar>
          <Navbar />
        </AppShell.Navbar>
        
        <AppShell.Main>
          <ScrollArea
            h="100%"
            type="scroll"
            scrollbarSize={6}
            styles={{
              viewport: { paddingBottom: 80 },
              scrollbar: { backgroundColor: 'transparent' },
              thumb: { backgroundColor: 'var(--mantine-color-dark-4)' }
            }}
          >
            {children}
          </ScrollArea>
        </AppShell.Main>
      </AppShell>

      {/* HIỂN THỊ MODAL TOÀN CỤC */}
      {activeModalProject && (
        <ProjectDetailModal
          project={activeModalProject}
          onClose={() => setActiveModalProject(null)}
          onUpdate={(updatedProject: Project) => {
            // Khi store cập nhật xong, chúng ta cập nhật lại reference nếu cần
            console.log("Sync Store thành công:", updatedProject.title);
          }}
        />
      )}
    </>
  );
}