import type {
  Conversation,
  Message,
  SendMessageInput,
} from '../../domain/messaging';

export interface ChatRepository {
  listConversations(): Promise<Conversation[]>;
  listMessages(conversationId: string): Promise<Message[]>;
  sendMessage(input: SendMessageInput): Promise<Message>;
}
