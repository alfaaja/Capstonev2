export type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  createdAt: string;
  isAdmin: boolean;
};

export type Conversation = {
  id: string;
  participantId: string;
  participantName: string;
  participantAvatarUrl?: string;
  lastMessage?: Message;
  unreadCount: number;
};

export type SendMessageInput = {
  conversationId: string;
  text: string;
};

export type Notification = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  readAt?: string;
  orderId?: string;
};
