import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { isUserAuthenticated } from '@/lib/supabaseServer';

export async function GET(req: Request) {
  try {
    // 1. Authenticate user
    const authenticated = await isUserAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Parse URL params
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (id) {
      // Return single case with details
      const conversation = await db.getConversation(id);
      if (!conversation) {
        return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
      }
      const messages = await db.getMessages(id);
      return NextResponse.json({ conversation, messages });
    }

    // Return list of all conversations
    const conversations = await db.getConversations();
    return NextResponse.json(conversations);
  } catch (error: any) {
    console.error('Cases API GET Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    // 1. Authenticate user
    const authenticated = await isUserAuthenticated();
    if (!authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Parse request body
    const { id, status } = await req.json();

    if (!id || !status) {
      return NextResponse.json({ error: 'ID and status are required' }, { status: 400 });
    }

    if (status !== 'new' && status !== 'in_progress' && status !== 'resolved') {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    // 3. Update case status
    const updated = await db.updateConversation(id, { status });
    if (!updated) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error('Cases API PATCH Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
