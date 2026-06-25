'use client';

import { useState, useRef, useEffect } from 'react';
import { Shield, Send, AlertTriangle, User, HelpCircle, Terminal, LogOut } from 'lucide-react';

interface Message {
  id: string;
  sender: 'student' | 'assistant' | 'system';
  content: string;
  category?: string;
  urgency?: string;
  safeguarding?: boolean;
  disposition?: string;
  created_at: string;
}

export default function Home() {
  // Welcome screen states
  const [isWelcomeOpen, setIsWelcomeOpen] = useState(true);
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  
  // Chatting states
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  
  // Safety flags
  const [hasCrisis, setHasCrisis] = useState(false);
  const [isEscalated, setIsEscalated] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Welcome Form handler
  const handleStartSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !studentEmail.trim()) return;
    
    setIsWelcomeOpen(false);
    
    // Greet the student automatically
    const systemGreeting: Message = {
      id: 'greeting',
      sender: 'assistant',
      content: `### WELCOME TO THE WELFARE SUPPORT CONSOLE v1.0.8\n\nHello **${studentName}**, I am your automated welfare assistant. I can guide you through university resources regarding housing, hardship funds, extenuating circumstances, IT issues, and general wellbeing.\n\n*Please note: I am an AI. I can answer routine questions itself, but if you need immigration advice, complex support, or if you are in a crisis, I will automatically escalate your case to our human welfare team.*\n\nHow can I support you today?`,
      created_at: new Date().toISOString()
    };
    
    setMessages([systemGreeting]);
  };

  // Send message handler
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || isLoading) return;

    const userText = messageInput;
    setMessageInput('');
    setErrorText(null);
    setIsLoading(true);

    // 1. Add user message locally
    const studentMsg: Message = {
      id: crypto.randomUUID(),
      sender: 'student',
      content: userText,
      created_at: new Date().toISOString()
    };
    setMessages(prev => [...prev, studentMsg]);

    try {
      // 2. Call backend route
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId,
          message: userText,
          studentName,
          studentEmail
        })
      });

      if (!response.ok) {
        throw new Error('Server connection offline. Please retry in a moment.');
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      // Update active conversation ID
      if (!conversationId && data.conversationId) {
        setConversationId(data.conversationId);
      }

      // 3. Add assistant reply and check triage rules
      const assistantMsg: Message = data.message;
      setMessages(prev => [...prev, assistantMsg]);

      if (data.triage) {
        if (data.triage.safeguarding) {
          setHasCrisis(true);
        }
        if (data.triage.disposition === 'escalate') {
          setIsEscalated(true);
        }
      }

    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || 'An error occurred. Please try again.');
      // Add error message to chat log as system notice
      setMessages(prev => [...prev, {
        id: crypto.randomUUID(),
        sender: 'system',
        content: `⚠️ COMMUNICATION FAILURE: ${err.message || 'Could not reach server.'}`,
        created_at: new Date().toISOString()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Render markdown links helper
  const renderMarkdown = (text: string) => {
    if (!text) return '';
    // Bold formatting: **text** -> <strong>text</strong>
    let formatted = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    // Italics formatting: *text* -> <em>text</em>
    formatted = formatted.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    // Markdown link formatting: [text](link)
    formatted = formatted.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, linkText, url) => {
      // Check if it is a external link or internal page link
      const target = url.startsWith('http') ? '_blank' : '_self';
      return `<a href="${url}" target="${target}" rel="noopener noreferrer" class="chat-link">${linkText}</a>`;
    });
    // Newline replacement: \n -> <br />
    // Headers rendering: ### Text -> <h3 class="chat-header">Text</h3>
    formatted = formatted.split('\n').map(line => {
      if (line.startsWith('### ')) {
        return `<h3 class="chat-header">${line.substring(4)}</h3>`;
      }
      return line;
    }).join('\n');

    formatted = formatted.replace(/\n/g, '<br />');
    return <div dangerouslySetInnerHTML={{ __html: formatted }} />;
  };

  return (
    <main className={isWelcomeOpen ? "min-h-screen flex flex-col justify-between p-4 md:p-8 max-w-4xl mx-auto relative z-10" : "h-screen w-screen max-w-full flex flex-col p-4 md:p-6 overflow-hidden relative z-10"}>
      
      {/* 1. Welcome Card Modal */}
      {isWelcomeOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="terminal-card pink max-w-md w-full">
            <div className="scanline" />
            <div className="flex items-center space-x-2 mb-6">
              <Terminal className="text-neon-pink w-6 h-6 animate-pulse" />
              <h2 className="text-xl font-bold glow-pink text-neon-pink">WELFARE_ASSIST_SYS</h2>
            </div>
            
            <p className="text-sm text-text-muted mb-6">
              INITIALIZE SECURE USER SESSION. PROVIDE STUDENT DETAILS TO ACTIVATE COUNSEL CHAT ROUTINES.
            </p>
            
            <form onSubmit={handleStartSession} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-neon-cyan uppercase mb-1 font-heading">Student Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pinaki A."
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="cyber-input focus:border-neon-pink"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-neon-cyan uppercase mb-1 font-heading">Student Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. pinaki@university.edu"
                  value={studentEmail}
                  onChange={(e) => setStudentEmail(e.target.value)}
                  className="cyber-input focus:border-neon-pink"
                />
              </div>
              <button type="submit" className="cyber-button pink w-full mt-2">
                [ INITIALIZE CONNECT ]
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. Main Chat Console Interface */}
      {!isWelcomeOpen && (
        <div className="flex flex-col flex-1 min-h-0 w-full terminal-card overflow-hidden">
          <div className="scanline cyan" />
          
          {/* Console Header */}
          <div className="border-b border-text-muted pb-3 mb-4 flex justify-between items-center text-xs flex-shrink-0">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 bg-neon-green rounded-full animate-ping" />
              <span className="font-bold text-neon-cyan glow-cyan uppercase">CONSOLE_LINK_SECURE</span>
            </div>
            <div className="text-text-muted text-right">
              USER: <span className="text-text-main">{studentName}</span> | <span className="text-text-main">{studentEmail}</span>
            </div>
          </div>

          {/* Emergency Crisis Alert Box */}
          {hasCrisis && (
            <div className="bg-red-950/40 border-2 border-neon-pink p-3 mb-4 flex items-start space-x-3 rounded animate-pulse flex-shrink-0">
              <AlertTriangle className="text-neon-pink w-6 h-6 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-heading font-bold text-neon-pink text-xs uppercase mb-1 glow-pink">
                  CRITICAL WELFARE SYSTEM TRIGGER
                </h4>
                <p className="text-xs text-text-main">
                  Our system has flagged potential risk signs. **Immediate human resources have been notified.**
                  <br />
                  If you are in immediate danger or need crisis support, please reach out directly:
                  <br />
                  📞 **Samaritans Helpline:** call **116 123** (free, confidential 24/7 support)
                  <br />
                  🚨 **Emergency Services:** dial **999**
                </p>
              </div>
            </div>
          )}

          {/* Active Case Escalation Message Banner */}
          {isEscalated && !hasCrisis && (
            <div className="bg-orange-950/30 border border-neon-orange p-3 mb-4 flex items-start space-x-3 rounded flex-shrink-0">
              <Shield className="text-neon-orange w-5 h-5 flex-shrink-0" />
              <div>
                <h4 className="font-heading font-bold text-neon-orange text-xs uppercase mb-1">
                  CASE ESCALATED TO SUPPORT STAFF
                </h4>
                <p className="text-xs text-text-main">
                  Your query has been queued for our team. A qualified adviser will contact you shortly at **{studentEmail}**. 
                  You may continue typing below to add logs or details to your file.
                </p>
              </div>
            </div>
          )}

          {/* Conversation History Area */}
          <div className="flex-1 min-h-0 overflow-y-auto pr-2 space-y-4 mb-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'student' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded px-4 py-3 text-sm ${
                    msg.sender === 'student'
                      ? 'bg-cyan-950/20 border border-neon-cyan text-text-main'
                      : msg.sender === 'system'
                      ? 'bg-red-950/20 border border-neon-pink text-neon-pink text-xs'
                      : 'bg-panel border border-neon-purple/70 text-text-main'
                  }`}
                >
                  <div className="flex items-center space-x-1.5 mb-1.5 opacity-50 text-[10px]">
                    {msg.sender === 'student' ? (
                      <>
                        <User className="w-3 h-3 text-neon-cyan" />
                        <span className="text-neon-cyan font-bold">STUDENT_TERMINAL</span>
                      </>
                    ) : msg.sender === 'system' ? (
                      <span className="text-neon-pink font-bold">SYS_ALERT</span>
                    ) : (
                      <>
                        <HelpCircle className="w-3 h-3 text-neon-purple" />
                        <span className="text-neon-purple font-bold">ASSIST_AI</span>
                      </>
                    )}
                    <span>• {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="break-words leading-relaxed font-body">
                    {msg.sender === 'system' ? msg.content : renderMarkdown(msg.content)}
                  </div>
                </div>
              </div>
            ))}
            
            {/* Typing indicator */}
            {isLoading && (
              <div className="flex flex-col items-start">
                <div className="bg-panel border border-neon-purple/40 rounded px-4 py-3 text-sm max-w-[80%] text-text-muted">
                  <div className="flex items-center space-x-1.5 mb-1.5 opacity-50 text-[10px]">
                    <HelpCircle className="w-3 h-3 text-neon-purple" />
                    <span className="text-neon-purple font-bold">ASSIST_AI</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="animate-pulse">Analyzing logs & fetching references...</span>
                    <span className="animate-ping font-black">■</span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Message input bar */}
          <form onSubmit={handleSendMessage} className="border-t border-text-muted/40 pt-4 flex space-x-3 flex-shrink-0">
            <div className="relative flex-1">
              <span className="absolute left-3 top-3 text-neon-cyan font-bold">&gt;</span>
              <input
                type="text"
                disabled={isLoading}
                placeholder="Enter query commands or text..."
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                className="cyber-input pl-7 focus:border-neon-cyan"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading || !messageInput.trim()}
              className="cyber-button font-bold flex items-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>[ SEND ]</span>
            </button>
          </form>
        </div>
      )}

      {/* Styled JSX to support chat specific components and styles */}
      <style jsx global>{`
        .chat-header {
          font-size: 15px;
          font-weight: 800;
          color: var(--neon-cyan);
          text-shadow: var(--glow-cyan);
          margin-top: 10px;
          margin-bottom: 5px;
          text-transform: uppercase;
        }
        .chat-link {
          color: var(--neon-cyan);
          text-decoration: underline;
          text-shadow: var(--glow-cyan);
          transition: all 0.2s;
        }
        .chat-link:hover {
          color: var(--neon-pink);
          text-shadow: var(--glow-pink);
        }
        strong {
          color: var(--text-main);
          font-weight: bold;
          text-shadow: 0 0 2px rgba(255,255,255,0.3);
        }
      `}</style>
    </main>
  );
}
