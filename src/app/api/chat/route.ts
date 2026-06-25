import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { triageMessage, generateResponse } from '@/lib/triage';

const URGENCY_RANK = {
  low: 0,
  medium: 1,
  high: 2,
  critical: 3,
};

function getHigherUrgency(a: 'low' | 'medium' | 'high' | 'critical', b: 'low' | 'medium' | 'high' | 'critical') {
  return URGENCY_RANK[a] >= URGENCY_RANK[b] ? a : b;
}

export async function POST(req: Request) {
  try {
    const { conversationId, message, studentName, studentEmail } = await req.json();

    if (!message || message.trim() === '') {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    let conversation;
    let isNewConversation = false;

    if (conversationId) {
      conversation = await db.getConversation(conversationId);
      if (!conversation) {
        return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
      }
    } else {
      if (!studentName || !studentEmail) {
        return NextResponse.json({ error: 'Student name and email are required to start a chat' }, { status: 400 });
      }
      conversation = await db.createConversation(studentName, studentEmail);
      isNewConversation = true;
    }

    // 1. Insert student's message into the database
    await db.insertMessage({
      conversation_id: conversation.id,
      sender: 'student',
      content: message,
    });

    // 2. Fetch conversation message history for LLM context
    const history = await db.getMessages(conversation.id);

    // 3. Triage the message
    const triage = await triageMessage(message, history.slice(0, -1)); // History excluding the latest message for clean context if needed, or pass full history

    // 4. Update conversation metadata (highest urgency and safeguarding status)
    const newUrgency = getHigherUrgency(conversation.urgency, triage.urgency);
    const newSafeguarding = conversation.safeguarding || triage.safeguarding;
    
    // If escalated or safeguarding, keep status as 'new' (or 'in_progress' if already assigned).
    // If handled successfully, it stays active.
    let newStatus = conversation.status;
    if (triage.disposition === 'escalate') {
      // If it was resolved, reopen it as new since it's escalated now
      if (newStatus === 'resolved') {
        newStatus = 'new';
      }
    }

    await db.updateConversation(conversation.id, {
      urgency: newUrgency,
      safeguarding: newSafeguarding,
      status: newStatus,
    });

    // 5. Generate assistant response grounded in the knowledge base
    const assistantReplyText = await generateResponse(
      conversation.student_name,
      message,
      history,
      triage
    );

    // 6. Insert assistant's reply and triage metadata into the database
    const assistantMessage = await db.insertMessage({
      conversation_id: conversation.id,
      sender: 'assistant',
      content: assistantReplyText,
      category: triage.category,
      urgency: triage.urgency,
      safeguarding: triage.safeguarding,
      disposition: triage.disposition,
      raw_triage: triage,
    });

    return NextResponse.json({
      conversationId: conversation.id,
      message: assistantMessage,
      triage: triage,
    });
  } catch (error: any) {
    console.error('Chat API Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
