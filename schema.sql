-- SQL Schema for AI Welfare Assistant

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create Conversations table
CREATE TABLE IF NOT EXISTS conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_name TEXT,
    student_email TEXT,
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'resolved')),
    urgency TEXT NOT NULL DEFAULT 'low' CHECK (urgency IN ('low', 'medium', 'high', 'critical')),
    safeguarding BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create Messages table
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender TEXT NOT NULL CHECK (sender IN ('student', 'assistant', 'system')),
    content TEXT NOT NULL,
    category TEXT CHECK (category IN ('academic', 'financial', 'visa or immigration', 'housing', 'health or wellbeing', 'other')),
    urgency TEXT CHECK (urgency IN ('low', 'medium', 'high', 'critical')),
    safeguarding BOOLEAN,
    disposition TEXT CHECK (disposition IN ('handle now', 'ask a clarifying question', 'escalate')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    raw_triage JSONB
);

-- Indexes for performance & quick queries in Dashboard
CREATE INDEX IF NOT EXISTS idx_conversations_status ON conversations(status);
CREATE INDEX IF NOT EXISTS idx_conversations_urgency ON conversations(urgency);
CREATE INDEX IF NOT EXISTS idx_conversations_safeguarding ON conversations(safeguarding);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_conversations_updated_at ON conversations(updated_at DESC);

-- Trigger function to update updated_at on conversation changes
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_conversations_updated_at
    BEFORE UPDATE ON conversations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
