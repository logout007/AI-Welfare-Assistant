import { createClient } from '@supabase/supabase-js';

// Types
export interface Conversation {
  id: string;
  student_name: string;
  student_email: string;
  status: 'new' | 'in_progress' | 'resolved';
  urgency: 'low' | 'medium' | 'high' | 'critical';
  safeguarding: boolean;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender: 'student' | 'assistant' | 'system';
  content: string;
  category?: 'academic' | 'financial' | 'visa or immigration' | 'housing' | 'health or wellbeing' | 'other';
  urgency?: 'low' | 'medium' | 'high' | 'critical';
  safeguarding?: boolean;
  disposition?: 'handle now' | 'ask a clarifying question' | 'escalate';
  created_at: string;
  raw_triage?: any;
}

// In-Memory Database Fallback for local testing without Supabase configured
class InMemoryDB {
  private conversations: Map<string, Conversation> = new Map();
  private messages: Message[] = [];

  constructor() {
    console.warn('⚠️ Supabase environment variables not fully configured. Using In-Memory Database Fallback.');
  }

  async getConversations(): Promise<Conversation[]> {
    return Array.from(this.conversations.values()).sort(
      (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    );
  }

  async getConversation(id: string): Promise<Conversation | null> {
    return this.conversations.get(id) || null;
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    return this.messages
      .filter((m) => m.conversation_id === conversationId)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }

  async createConversation(student_name: string, student_email: string): Promise<Conversation> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const conversation: Conversation = {
      id,
      student_name,
      student_email,
      status: 'new',
      urgency: 'low',
      safeguarding: false,
      created_at: now,
      updated_at: now,
    };
    this.conversations.set(id, conversation);
    return conversation;
  }

  async updateConversation(
    id: string,
    updates: Partial<Pick<Conversation, 'status' | 'urgency' | 'safeguarding'>>
  ): Promise<Conversation | null> {
    const conversation = this.conversations.get(id);
    if (!conversation) return null;

    const updated = {
      ...conversation,
      ...updates,
      updated_at: new Date().toISOString(),
    };
    this.conversations.set(id, updated);
    return updated;
  }

  async insertMessage(message: Omit<Message, 'id' | 'created_at'>): Promise<Message> {
    const id = crypto.randomUUID();
    const created_at = new Date().toISOString();
    const newMessage: Message = {
      ...message,
      id,
      created_at,
    };
    this.messages.push(newMessage);
    return newMessage;
  }
}

// Database Connection
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const isSupabaseConfigured = !!(supabaseUrl && supabaseServiceKey);

const supabaseAdmin = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    })
  : null;

const inMemoryDB = !isSupabaseConfigured ? new InMemoryDB() : null;

export const db = {
  isFallback: !isSupabaseConfigured,

  async getConversations(): Promise<Conversation[]> {
    if (inMemoryDB) return inMemoryDB.getConversations();

    const { data, error } = await supabaseAdmin!
      .from('conversations')
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) {
      console.error('Supabase getConversations error:', error);
      throw error;
    }
    return data || [];
  },

  async getConversation(id: string): Promise<Conversation | null> {
    if (inMemoryDB) return inMemoryDB.getConversation(id);

    const { data, error } = await supabaseAdmin!
      .from('conversations')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // Not found
      console.error('Supabase getConversation error:', error);
      throw error;
    }
    return data;
  },

  async getMessages(conversationId: string): Promise<Message[]> {
    if (inMemoryDB) return inMemoryDB.getMessages(conversationId);

    const { data, error } = await supabaseAdmin!
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Supabase getMessages error:', error);
      throw error;
    }
    return data || [];
  },

  async createConversation(student_name: string, student_email: string): Promise<Conversation> {
    if (inMemoryDB) return inMemoryDB.createConversation(student_name, student_email);

    const { data, error } = await supabaseAdmin!
      .from('conversations')
      .insert({
        student_name,
        student_email,
        status: 'new',
        urgency: 'low',
        safeguarding: false,
      })
      .select()
      .single();

    if (error) {
      console.error('Supabase createConversation error:', error);
      throw error;
    }
    return data;
  },

  async updateConversation(
    id: string,
    updates: Partial<Pick<Conversation, 'status' | 'urgency' | 'safeguarding'>>
  ): Promise<Conversation | null> {
    if (inMemoryDB) return inMemoryDB.updateConversation(id, updates);

    const { data, error } = await supabaseAdmin!
      .from('conversations')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Supabase updateConversation error:', error);
      throw error;
    }
    return data;
  },

  async insertMessage(message: Omit<Message, 'id' | 'created_at'>): Promise<Message> {
    if (inMemoryDB) return inMemoryDB.insertMessage(message);

    const { data, error } = await supabaseAdmin!
      .from('messages')
      .insert({
        conversation_id: message.conversation_id,
        sender: message.sender,
        content: message.content,
        category: message.category,
        urgency: message.urgency,
        safeguarding: message.safeguarding,
        disposition: message.disposition,
        raw_triage: message.raw_triage,
      })
      .select()
      .single();

    if (error) {
      console.error('Supabase insertMessage error:', error);
      throw error;
    }
    return data;
  },
};
