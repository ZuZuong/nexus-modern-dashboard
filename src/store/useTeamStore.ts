import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Friend { id: string; name: string; avatar: string; status: 'online' | 'offline'; isFriend: boolean; unread: number; lastMsg: string; }
export interface ChatGroup { id: string; name: string; lastMsg: string; members: number; avatar: string; unread: number; }
export interface Message { id: string; senderId: string; text: string; timestamp: number; }

interface TeamState {
  friends: Friend[];
  chatGroups: ChatGroup[];
  sentRequests: string[];
  chatHistory: Record<string, Message[]>;
  
  // Tín hiệu mở Modal Tạo Nhóm
  isCreateGroupOpen: boolean;
  setIsCreateGroupOpen: (val: boolean) => void;
  
  addFriend: (id: string) => void;
  sendRequest: (id: string) => void;
  sendMessage: (targetId: string, text: string, type: 'group' | 'friend') => void;
  markAsRead: (targetId: string, type: 'group' | 'friend') => void;
  createGroup: (newGroup: ChatGroup) => void;
}

export const useTeamStore = create<TeamState>()(
  persist(
    (set) => ({
      friends: [
        { id: '1', name: 'Nguyễn Văn A', avatar: 'https://i.pravatar.cc/150?u=1', status: 'online', isFriend: true, unread: 2, lastMsg: 'Tối nay chạy deadline nhé!' },
        { id: '2', name: 'HUTECH Alumni', avatar: 'https://i.pravatar.cc/150?u=2', status: 'offline', isFriend: false, unread: 0, lastMsg: '' },
      ],
      chatGroups: [
        { id: 'g1', name: 'Nexus Core Team', lastMsg: 'Mọi người check task nhé!', members: 12, avatar: 'https://i.pravatar.cc/150?u=g1', unread: 5 },
      ],
      sentRequests: [],
      chatHistory: { 'g1': [{ id: 'm1', senderId: 'other', text: 'Mọi người check task nhé!', timestamp: Date.now() - 100000 }] },

      isCreateGroupOpen: false,
      setIsCreateGroupOpen: (val) => set({ isCreateGroupOpen: val }),

      addFriend: (id) => set((s) => ({ friends: s.friends.map(f => f.id === id ? { ...f, isFriend: true } : f) })),
      sendRequest: (id) => set((s) => ({ sentRequests: [...s.sentRequests, id] })),
      
      sendMessage: (targetId, text, type) => set((s) => {
        const newMessage: Message = { id: Date.now().toString(), senderId: 'me', text, timestamp: Date.now() };
        const history = s.chatHistory[targetId] || [];
        const friends = type === 'friend' ? s.friends.map(f => f.id === targetId ? { ...f, lastMsg: text } : f) : s.friends;
        const chatGroups = type === 'group' ? s.chatGroups.map(g => g.id === targetId ? { ...g, lastMsg: text } : g) : s.chatGroups;
        return { chatHistory: { ...s.chatHistory, [targetId]: [...history, newMessage] }, friends, chatGroups };
      }),

      markAsRead: (targetId, type) => set((s) => ({
        friends: type === 'friend' ? s.friends.map(f => f.id === targetId ? { ...f, unread: 0 } : f) : s.friends,
        chatGroups: type === 'group' ? s.chatGroups.map(g => g.id === targetId ? { ...g, unread: 0 } : g) : s.chatGroups,
      })),

      createGroup: (newGroup) => set((s) => ({ chatGroups: [newGroup, ...s.chatGroups] }))
    }),
    { 
      name: 'nexus-team-storage',
      partialize: (state) => ({ friends: state.friends, chatGroups: state.chatGroups, sentRequests: state.sentRequests, chatHistory: state.chatHistory })
    }
  )
);