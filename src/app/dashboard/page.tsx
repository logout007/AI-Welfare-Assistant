'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';
import { 
  ShieldAlert, 
  User, 
  Clock, 
  CheckCircle, 
  HelpCircle, 
  Terminal, 
  LogOut, 
  FileText, 
  RefreshCw,
  AlertTriangle
} from 'lucide-react';

interface Conversation {
  id: string;
  student_name: string;
  student_email: string;
  status: 'new' | 'in_progress' | 'resolved';
  urgency: 'low' | 'medium' | 'high' | 'critical';
  safeguarding: boolean;
  created_at: string;
  updated_at: string;
}

interface Message {
  id: string;
  conversation_id: string;
  sender: 'student' | 'assistant' | 'system';
  content: string;
  category?: string;
  urgency?: string;
  safeguarding?: boolean;
  disposition?: string;
  created_at: string;
  raw_triage?: any;
}

export default function DashboardPage() {
  const router = useRouter();
  
  // Dashboard States
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [selectedMessages, setSelectedMessages] = useState<Message[]>([]);
  
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  // Authenticate user on client-side
  useEffect(() => {
    const checkAuth = async () => {
      if (isSupabaseConfigured) {
        const { data: { session } } = await supabase!.auth.getSession();
        if (!session) {
          router.push('/login');
        } else {
          setIsAuthLoading(false);
        }
      } else {
        // Fallback mock check
        const isMockAuth = localStorage.getItem('welfare_staff_mock_auth') === 'true';
        if (!isMockAuth) {
          router.push('/login');
        } else {
          setIsAuthLoading(false);
        }
      }
    };
    checkAuth();
  }, [router]);

  // Load conversations list
  const loadConversations = async (silent = false) => {
    if (!silent) setIsDataLoading(true);
    setErrorText(null);
    try {
      const response = await fetch('/api/cases');
      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login');
          return;
        }
        throw new Error('Could not fetch student cases.');
      }
      const data = await response.json();
      
      // Sort: Safeguarding first, then Urgency level, then updated_at
      const urgencyWeights = { critical: 3, high: 2, medium: 1, low: 0 };
      const sorted: Conversation[] = data.sort((a: Conversation, b: Conversation) => {
        if (a.safeguarding && !b.safeguarding) return -1;
        if (!a.safeguarding && b.safeguarding) return 1;
        
        const urgencyDiff = urgencyWeights[b.urgency] - urgencyWeights[a.urgency];
        if (urgencyDiff !== 0) return urgencyDiff;
        
        return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      });

      setConversations(sorted);
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || 'Failed to fetch conversations.');
    } finally {
      setIsDataLoading(false);
    }
  };

  // Load selected conversation messages
  const loadCaseDetails = async (id: string) => {
    setIsDataLoading(true);
    setErrorText(null);
    try {
      const response = await fetch(`/api/cases?id=${id}`);
      if (!response.ok) {
        throw new Error('Could not load case details.');
      }
      const data = await response.json();
      setSelectedConversation(data.conversation);
      setSelectedMessages(data.messages);
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || 'Failed to load case logs.');
    } finally {
      setIsDataLoading(false);
    }
  };

  // Trigger loading on mount after auth is ready
  useEffect(() => {
    if (!isAuthLoading) {
      loadConversations();
    }
  }, [isAuthLoading]);

  // Load selected case when id changes
  useEffect(() => {
    if (selectedCaseId) {
      loadCaseDetails(selectedCaseId);
    } else {
      setSelectedConversation(null);
      setSelectedMessages([]);
    }
  }, [selectedCaseId]);

  // Update conversation status handler
  const handleUpdateStatus = async (status: 'new' | 'in_progress' | 'resolved') => {
    if (!selectedCaseId || isUpdatingStatus) return;
    setIsUpdatingStatus(true);
    try {
      const response = await fetch('/api/cases', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedCaseId, status })
      });
      
      if (!response.ok) {
        throw new Error('Failed to update case status.');
      }
      
      const updatedConv = await response.json();
      setSelectedConversation(updatedConv);
      
      // Update locally in sidebar
      setConversations(prev => prev.map(c => c.id === selectedCaseId ? { ...c, status } : c));
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to update status.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Logout handler
  const handleLogout = async () => {
    if (isSupabaseConfigured) {
      await supabase!.auth.signOut();
    }
    localStorage.removeItem('welfare_staff_mock_auth');
    router.push('/login');
  };

  if (isAuthLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="flex items-center space-x-2 text-neon-cyan">
          <RefreshCw className="animate-spin w-5 h-5" />
          <span className="font-heading uppercase">Verifying staff credentials...</span>
        </div>
      </main>
    );
  }

  return (
    <main className="h-screen max-h-screen overflow-hidden flex flex-col p-4 md:p-6 relative z-10 max-w-7xl mx-auto">
      
      {/* Header bar */}
      <header className="border-b border-text-muted/40 pb-4 mb-6 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <Terminal className="text-neon-pink w-6 h-6 animate-pulse" />
          <h1 className="text-xl font-bold glow-pink text-neon-pink">STAFF_TRIAGE_DESK v1.0.8</h1>
        </div>
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => loadConversations(false)}
            disabled={isDataLoading}
            className="cyber-button text-xs font-bold py-1 px-3"
          >
            [ REFRESH ]
          </button>
          <button 
            onClick={handleLogout}
            className="cyber-button pink text-xs font-bold py-1 px-3 flex items-center space-x-1"
          >
            <LogOut className="w-3 h-3" />
            <span>[ DISCONNECT ]</span>
          </button>
        </div>
      </header>

      {/* Main Split Interface */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 h-[80vh]">
        
        {/* Sidebar Case Queue List */}
        <div className="md:col-span-1 terminal-card flex flex-col">
          <div className="scanline cyan" />
          <h3 className="text-sm font-bold text-neon-cyan glow-cyan mb-4 flex items-center justify-between">
            <span>TRIAGE_QUEUE</span>
            <span className="text-[10px] text-text-muted">({conversations.length} ACTIVE)</span>
          </h3>

          <div className="flex-1 overflow-y-auto space-y-3 pr-2 no-scrollbar">
            {conversations.length === 0 ? (
              <p className="text-text-muted text-xs text-center py-8">Queue is empty. No escalated cases.</p>
            ) : (
              conversations.map((c) => (
                <div
                  key={c.id}
                  onClick={() => setSelectedCaseId(c.id)}
                  className={`p-3 border rounded cursor-pointer transition-all ${
                    selectedCaseId === c.id
                      ? 'bg-cyan-950/20 border-neon-cyan shadow-[0_0_10px_rgba(0,240,255,0.2)]'
                      : c.safeguarding
                      ? 'border-neon-pink bg-red-950/5 hover:bg-red-950/10'
                      : 'border-text-muted/30 hover:border-text-muted'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-bold text-xs truncate max-w-[150px]">{c.student_name}</span>
                    <div className="flex space-x-1">
                      <span className={`badge ${c.urgency}`}>{c.urgency}</span>
                      <span className={`badge text-[9px] px-1.5 py-0.5 ${
                        c.status === 'new' ? 'critical' : c.status === 'in_progress' ? 'high' : 'low'
                      }`}>
                        {c.status}
                      </span>
                    </div>
                  </div>
                  
                  <div className="text-[10px] text-text-muted mb-2 truncate">{c.student_email}</div>
                  
                  <div className="flex justify-between items-center text-[9px]">
                    <div className="flex items-center space-x-1">
                      <Clock className="w-2.5 h-2.5" />
                      <span>{new Date(c.updated_at).toLocaleDateString()} {new Date(c.updated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    {c.safeguarding && (
                      <span className="text-neon-pink font-bold animate-pulse text-[8px] tracking-tighter">
                        ⚠️ SAFEGUARDING
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Case Inspection Panel */}
        <div className="md:col-span-2 terminal-card pink flex flex-col">
          <div className="scanline" />

          {selectedConversation ? (
            <div className="flex flex-col h-full">
              
              {/* Inspection Header */}
              <div className="border-b border-text-muted/30 pb-4 mb-4 flex justify-between items-start">
                <div>
                  <h2 className="text-md font-bold glow-pink text-neon-pink mb-1">
                    INSPECT: {selectedConversation.student_name}
                  </h2>
                  <p className="text-xs text-text-muted">
                    EMAIL: <span className="text-text-main">{selectedConversation.student_email}</span> | UUID: <span className="text-[10px] select-all">{selectedConversation.id}</span>
                  </p>
                </div>
                
                {/* Status Switcher panel */}
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-bold text-neon-cyan uppercase mb-1 font-heading">Set Case Status</span>
                  <div className="flex border border-neon-cyan rounded overflow-hidden text-xs">
                    {(['new', 'in_progress', 'resolved'] as const).map((st) => (
                      <button
                        key={st}
                        onClick={() => handleUpdateStatus(st)}
                        disabled={isUpdatingStatus}
                        className={`px-3 py-1 font-bold uppercase transition-all ${
                          selectedConversation.status === st
                            ? 'bg-neon-cyan text-bg-dark font-black'
                            : 'bg-transparent text-neon-cyan hover:bg-neon-cyan/10'
                        }`}
                      >
                        {st === 'in_progress' ? 'Active' : st}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Safeguarding Alert Banner */}
              {selectedConversation.safeguarding && (
                <div className="bg-red-950/40 border border-neon-pink px-4 py-2 mb-4 rounded flex items-center space-x-3 text-xs text-neon-pink animate-pulse">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                  <span className="font-bold">PRIORITY ACTION REQUIRED: SAFEGUARDING RISK TRIGGERED ON THIS FILE</span>
                </div>
              )}

              {/* Chat log & Triage details */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-4">
                {selectedMessages.map((msg, index) => (
                  <div key={msg.id} className="space-y-2">
                    
                    {/* Message Bubble */}
                    <div className={`flex flex-col ${msg.sender === 'student' ? 'items-end' : 'items-start'}`}>
                      <div className={`max-w-[90%] rounded px-4 py-3 text-sm ${
                        msg.sender === 'student'
                          ? 'bg-cyan-950/10 border border-neon-cyan text-text-main'
                          : 'bg-bg-terminal border border-neon-purple/50 text-text-main'
                      }`}>
                        <div className="flex items-center space-x-2 mb-1.5 opacity-50 text-[10px]">
                          <span className="font-bold">
                            {msg.sender === 'student' ? 'STUDENT' : 'ASSISTANT_AI'}
                          </span>
                          <span>• {new Date(msg.created_at).toLocaleTimeString()}</span>
                        </div>
                        <div className="whitespace-pre-wrap font-body leading-relaxed">{msg.content}</div>
                      </div>
                    </div>

                    {/* AI Triage Metadata for Assistant turns */}
                    {msg.sender === 'assistant' && msg.raw_triage && (
                      <div className="pl-4 max-w-[90%]">
                        <details className="text-xs border border-text-muted/20 bg-bg-dark/40 rounded overflow-hidden">
                          <summary className="p-2 cursor-pointer text-text-muted select-none font-bold hover:text-neon-cyan">
                            [+] INSPECT TRIAGE METADATA FOR THIS TURN
                          </summary>
                          <div className="p-3 border-t border-text-muted/20 space-y-2 text-[11px] font-body bg-bg-terminal/50 text-text-muted">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                              <div>
                                <span className="block text-[8px] font-heading font-bold text-neon-cyan uppercase">Category</span>
                                <span className="text-text-main font-bold">{msg.raw_triage.category}</span>
                              </div>
                              <div>
                                <span className="block text-[8px] font-heading font-bold text-neon-cyan uppercase">Urgency</span>
                                <span className={`badge ${msg.raw_triage.urgency}`}>{msg.raw_triage.urgency}</span>
                              </div>
                              <div>
                                <span className="block text-[8px] font-heading font-bold text-neon-cyan uppercase">Safeguarding</span>
                                <span className={`text-text-main font-bold ${msg.raw_triage.safeguarding ? 'text-neon-pink glow-pink' : ''}`}>
                                  {msg.raw_triage.safeguarding ? 'TRUE' : 'FALSE'}
                                </span>
                              </div>
                              <div>
                                <span className="block text-[8px] font-heading font-bold text-neon-cyan uppercase">Disposition</span>
                                <span className="text-text-main font-bold">{msg.raw_triage.disposition}</span>
                              </div>
                            </div>
                            <div className="mt-2 border-t border-text-muted/10 pt-2">
                              <span className="block text-[8px] font-heading font-bold text-neon-cyan uppercase">Triage Reason</span>
                              <p className="text-text-main italic">"{msg.raw_triage.reason}"</p>
                            </div>
                          </div>
                        </details>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <Terminal className="text-neon-pink w-16 h-16 mb-4 opacity-30 animate-pulse" />
              <h3 className="text-md font-bold text-neon-pink glow-pink mb-2">INSPECTION NODE STANDBY</h3>
              <p className="text-xs text-text-muted max-w-sm">
                Select an escalated case conversation record from the sidebar queue console to inspect chat logs and triage parameters.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
// Adding keyframes explicitly for tailwind standard compilation compatibility
const styleFix = `
.badge.low { background-color: rgba(0, 240, 255, 0.15) !important; color: #00f0ff !important; border: 1px solid #00f0ff !important; }
.badge.medium { background-color: rgba(157, 78, 221, 0.15) !important; color: #b026ff !important; border: 1px solid #b026ff !important; }
.badge.high { background-color: rgba(255, 159, 28, 0.15) !important; color: #ff9f1c !important; border: 1px solid #ff9f1c !important; }
.badge.critical { background-color: rgba(255, 0, 127, 0.15) !important; color: #ff007f !important; border: 1px solid #ff007f !important; }
`;
if (typeof document !== 'undefined') {
  const styleEl = document.createElement('style');
  styleEl.textContent = styleFix;
  document.head.appendChild(styleEl);
}
