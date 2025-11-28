// components/mediAi/FloatingChatBubble.jsx
import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, X, Plus, Trash2, Download, Menu, ThumbsUp, ThumbsDown, 
  Bot, User, Shield
} from 'lucide-react';
import io from 'socket.io-client';

const FloatingChatBubble = () => {
  // State
  const [isOpen, setIsOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ 
    x: typeof window !== 'undefined' ? window.innerWidth - 90 : 100, 
    y: 20 
  });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  
  // Refs
  const messagesEndRef = useRef(null);
  const widgetRef = useRef(null);
  const inputRef = useRef(null);

  // Modern color scheme matching your app
  const colors = {
    primary: '#6366F1',
    primaryLight: '#8B5CF6',
    secondary: '#06D6A0',
    accent: '#F59E0B',
    background: '#0F172A',
    surface: '#1E293B',
    surfaceLight: '#334155',
    text: '#F8FAFC',
    textMuted: '#94A3B8',
    border: '#475569',
    error: '#EF4444',
    success: '#10B981'
  };

  // Medical quick actions
  const quickActions = [
    { 
      emoji: '🩺', 
      text: 'AI Diagnosis', 
      prompt: 'I need intelligent medical analysis of my symptoms'
    },
    { 
      emoji: '💊', 
      text: 'Medications', 
      prompt: 'I want information about medications and their effects'
    },
    { 
      emoji: '📋', 
      text: 'Symptom Analysis', 
      prompt: 'Can you analyze these symptoms and advise me?'
    },
    { 
      emoji: '🛡️', 
      text: 'Prevention', 
      prompt: 'What are preventive measures to maintain good health?'
    }
  ];

  // Socket connection
  useEffect(() => {
    const newSocket = io('https://ai-chatbot-backend-ouvg.onrender.com');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setIsConnected(true);
      if (messages.length === 0) {
        setMessages([{
          id: Date.now(),
          type: 'ai',
          text: '**🩺 Hello! I am your Medical AI Assistant.**\n\nI am here to assist you with health questions. Tell me about your symptoms, ask for medical information, or use the quick actions below.',
          timestamp: new Date()
        }]);
      }
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
    });

    newSocket.on('streaming_response', (data) => {
      setMessages(prev => {
        const lastMessage = prev[prev.length - 1];
        
        if (lastMessage && lastMessage.type === 'ai' && data.partial) {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...lastMessage,
            text: data.text,
            isStreaming: true,
            timestamp: new Date()
          };
          return updated;
        } else if (!data.partial) {
          if (lastMessage && lastMessage.type === 'ai') {
            const updated = [...prev];
            updated[updated.length - 1] = {
              ...lastMessage,
              text: data.text,
              isStreaming: false,
              timestamp: new Date()
            };
            return updated;
          } else {
            return [...prev, {
              id: Date.now(),
              type: 'ai',
              text: data.text,
              isStreaming: false,
              timestamp: new Date()
            }];
          }
        }
        return prev;
      });
      setIsLoading(false);
    });

    return () => {
      if (newSocket) newSocket.close();
    };
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current && isOpen) {
      messagesEndRef.current.scrollIntoView({ 
        behavior: "smooth",
        block: "end"
      });
    }
  }, [messages, isOpen]);

  // Dragging functionality
  const handleMouseDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    
    const newX = e.clientX - dragOffset.x;
    const newY = e.clientY - dragOffset.y;
    
    const widgetWidth = isOpen ? 400 : 70;
    const widgetHeight = isOpen ? (isMinimized ? 80 : 600) : 70;
    
    const boundedX = Math.max(10, Math.min(newX, window.innerWidth - widgetWidth - 10));
    const boundedY = Math.max(10, Math.min(newY, window.innerHeight - widgetHeight - 10));
    
    setPosition({ x: boundedX, y: boundedY });
  };

  const handleMouseUp = () => {
    if (!isDragging) return;
    
    setIsDragging(false);
    
    // Return to top right corner
    const widgetWidth = isOpen ? 400 : 70;
    const widgetHeight = isOpen ? (isMinimized ? 80 : 600) : 70;
    
    setPosition({
      x: window.innerWidth - widgetWidth - 20,
      y: 20
    });
  };

  // Event listeners for dragging
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'grabbing';
      document.body.style.userSelect = 'none';
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isDragging]);

  // Message handling
  const sendMessage = () => {
    if (!inputMessage.trim() || isLoading || !isConnected) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      text: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    socket.emit('send_message', { message: inputMessage });
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleQuickAction = (prompt) => {
    setInputMessage(prompt);
    setTimeout(() => sendMessage(), 100);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Chat controls
  const toggleChat = () => {
    const wasOpen = isOpen;
    setIsOpen(!isOpen);
    setShowMenu(false);
    setIsMinimized(false);
    
    const widgetWidth = !wasOpen ? 400 : 70;
    setPosition({
      x: window.innerWidth - widgetWidth - 20,
      y: 20
    });
    
    if (!wasOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  };

  const toggleMinimize = () => {
    setIsMinimized(!isMinimized);
    setPosition({
      x: window.innerWidth - 400 - 20,
      y: 20
    });
  };

  const startNewChat = () => {
    setMessages([{
      id: Date.now(),
      type: 'ai',
      text: '**🔄 New Conversation**\n\nHello! I am your Medical AI Assistant. How can I help you today?',
      timestamp: new Date()
    }]);
    setShowClearConfirm(false);
    setShowMenu(false);
  };

  const clearChat = () => {
    setShowClearConfirm(true);
  };

  const confirmClear = () => {
    startNewChat();
  };

  const cancelClear = () => {
    setShowClearConfirm(false);
  };

  const exportChat = () => {
    const chatText = messages.map(msg => 
      `${msg.type === 'user' ? '👤 You' : '🤖 Assistant'}: ${msg.text}`
    ).join('\n\n');
    
    const blob = new Blob([chatText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medical-conversation-${new Date().toLocaleDateString()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const rateResponse = (messageId, rating) => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId ? { ...msg, rating } : msg
    ));
  };

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const widgetWidth = isOpen ? 400 : 70;
      setPosition({
        x: window.innerWidth - widgetWidth - 20,
        y: 20
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isOpen]);

  // Styles
  const widgetStyle = {
    position: 'fixed',
    left: `${position.x}px`,
    top: `${position.y}px`,
    zIndex: 10000,
    transition: isDragging ? 'none' : 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
    transform: isDragging ? 'scale(1.02) rotate(1deg)' : 'scale(1) rotate(0deg)',
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'
  };

  const chatWindowStyle = {
    width: '400px',
    height: isMinimized ? '80px' : '600px',
    background: colors.surface,
    borderRadius: '20px',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255,255,255,0.1)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    border: `1px solid ${colors.border}`,
    backdropFilter: 'blur(20px)',
    opacity: isMinimized ? 0.9 : 1
  };

  const headerStyle = {
    background: `linear-gradient(135deg, ${colors.primary}, ${colors.primaryLight})`,
    color: colors.text,
    padding: '20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    cursor: isDragging ? 'grabbing' : 'move',
    userSelect: 'none',
    flexShrink: 0
  };

  const buttonStyle = (disabled = false) => ({
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    border: 'none',
    background: 'rgba(255,255,255,0.2)',
    color: colors.text,
    cursor: disabled ? 'not-allowed' : 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
    backdropFilter: 'blur(10px)',
    opacity: disabled ? 0.5 : 1
  });

  return (
    <div ref={widgetRef} style={widgetStyle}>
      {isOpen ? (
        <div style={chatWindowStyle}>
          {/* Header */}
          <div style={headerStyle} onMouseDown={handleMouseDown}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px',
                backdropFilter: 'blur(10px)'
              }}>
                <Bot size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '16px', marginBottom: '2px' }}>
                  Medical AI Assistant
                </div>
                <div style={{ fontSize: '12px', opacity: 0.9, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: isConnected ? colors.success : colors.error
                  }} />
                  {isConnected ? 'Connected' : 'Disconnected'}
                </div>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={toggleMinimize}
                style={buttonStyle()}
                title={isMinimized ? 'Expand' : 'Minimize'}
              >
                {isMinimized ? '+' : '−'}
              </button>

              <button
                onClick={() => setShowMenu(!showMenu)}
                style={buttonStyle()}
              >
                <Menu size={16} />
              </button>

              <button
                onClick={toggleChat}
                style={buttonStyle()}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Dropdown Menu */}
          {showMenu && (
            <div style={{
              position: 'absolute',
              top: '76px',
              right: '20px',
              background: colors.surfaceLight,
              borderRadius: '12px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
              border: `1px solid ${colors.border}`,
              zIndex: 1000,
              padding: '8px',
              minWidth: '180px',
              backdropFilter: 'blur(20px)'
            }}>
              <button
                onClick={startNewChat}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: 'none',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  fontSize: '14px',
                  color: colors.text,
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'rgba(255,255,255,0.1)';
                }}
              >
                <Plus size={16} />
                New Conversation
              </button>
              
              <button
                onClick={exportChat}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: 'none',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  fontSize: '14px',
                  color: colors.text,
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'rgba(255,255,255,0.1)';
                }}
              >
                <Download size={16} />
                Export
              </button>
              
              <button
                onClick={clearChat}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: 'none',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  fontSize: '14px',
                  color: colors.error,
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'rgba(239, 68, 68, 0.1)';
                }}
              >
                <Trash2 size={16} />
                Clear
              </button>
            </div>
          )}

          {/* Clear Confirmation */}
          {showClearConfirm && (
            <div style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              background: colors.surfaceLight,
              borderRadius: '16px',
              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
              padding: '24px',
              zIndex: 1001,
              textAlign: 'center',
              border: `1px solid ${colors.border}`,
              width: '300px',
              backdropFilter: 'blur(20px)'
            }}>
              <div style={{ fontSize: '18px', fontWeight: 700, marginBottom: '12px', color: colors.text }}>
                🗑️ Clear Conversation
              </div>
              <div style={{ fontSize: '14px', color: colors.textMuted, marginBottom: '20px', lineHeight: 1.5 }}>
                Are you sure you want to clear this conversation? This action cannot be undone.
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                <button
                  onClick={cancelClear}
                  style={{
                    padding: '10px 20px',
                    background: 'rgba(255,255,255,0.1)',
                    border: `1px solid ${colors.border}`,
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: colors.text,
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = 'rgba(255,255,255,0.2)';
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={confirmClear}
                  style={{
                    padding: '10px 20px',
                    background: colors.error,
                    border: 'none',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 600,
                    color: colors.text,
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = '#DC2626';
                  }}
                >
                  Yes, Clear
                </button>
              </div>
            </div>
          )}

          {!isMinimized && (
            <>
              {/* Messages Area */}
              <div style={{
                flex: 1,
                overflowY: 'auto',
                padding: '20px',
                background: `linear-gradient(135deg, ${colors.background}, ${colors.surface})`,
                display: 'flex',
                flexDirection: 'column'
              }}>
                {messages.length === 0 ? (
                  <div style={{ 
                    textAlign: 'center', 
                    color: colors.textMuted, 
                    padding: '40px 20px',
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center'
                  }}>
                    <div style={{ 
                      width: '80px', 
                      height: '80px', 
                      borderRadius: '20px',
                      background: `linear-gradient(135deg, ${colors.primary}, ${colors.primaryLight})`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      margin: '0 auto 20px',
                      fontSize: '32px',
                      color: colors.text
                    }}>
                      <Bot size={32} />
                    </div>
                    <h3 style={{ fontWeight: 700, marginBottom: '8px', color: colors.text, fontSize: '18px' }}>
                      Medical AI Assistant
                    </h3>
                    <p style={{ fontSize: '14px', marginBottom: '30px', lineHeight: 1.5 }}>
                      Chat with your AI assistant for personalized medical advice
                    </p>
                    
                    {/* Emergency Banner */}
                    <div style={{
                      background: `linear-gradient(135deg, ${colors.error}, #DC2626)`,
                      color: colors.text,
                      padding: '12px 16px',
                      borderRadius: '12px',
                      marginBottom: '24px',
                      fontSize: '13px',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px'
                    }}>
                      <span>🚨</span>
                      Emergency: Call 911
                    </div>

                    {/* Quick Actions */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      {quickActions.map((action, index) => (
                        <button
                          key={index}
                          onClick={() => handleQuickAction(action.prompt)}
                          style={{
                            background: colors.surfaceLight,
                            border: `1px solid ${colors.border}`,
                            borderRadius: '14px',
                            padding: '16px 8px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            fontWeight: 600,
                            transition: 'all 0.3s ease',
                            color: colors.text,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '8px'
                          }}
                          onMouseEnter={(e) => {
                            e.target.style.background = `linear-gradient(135deg, ${colors.primary}, ${colors.primaryLight})`;
                            e.target.style.transform = 'translateY(-2px)';
                          }}
                          onMouseLeave={(e) => {
                            e.target.style.background = colors.surfaceLight;
                            e.target.style.transform = 'translateY(0)';
                          }}
                        >
                          <div style={{ fontSize: '20px' }}>
                            {action.emoji}
                          </div>
                          <div>{action.text}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        style={{
                          display: 'flex',
                          gap: '12px',
                          alignItems: 'flex-start',
                          flexDirection: message.type === 'user' ? 'row-reverse' : 'row'
                        }}
                      >
                        {/* Avatar */}
                        <div style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '10px',
                          background: message.type === 'user' 
                            ? `linear-gradient(135deg, ${colors.primary}, ${colors.primaryLight})`
                            : `linear-gradient(135deg, ${colors.secondary}, #10B981)`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          color: colors.text,
                          fontSize: '14px'
                        }}>
                          {message.type === 'user' ? <User size={16} /> : <Bot size={16} />}
                        </div>
                        
                        {/* Message Bubble */}
                        <div style={{
                          background: message.type === 'user' 
                            ? `linear-gradient(135deg, ${colors.primary}, ${colors.primaryLight})`
                            : colors.surfaceLight,
                          color: colors.text,
                          padding: '14px 16px',
                          borderRadius: message.type === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                          maxWidth: '75%',
                          border: message.type === 'user' ? 'none' : `1px solid ${colors.border}`,
                          fontSize: '14px',
                          lineHeight: 1.5,
                          wordWrap: 'break-word',
                          boxShadow: message.type === 'user' ? '0 4px 12px rgba(99, 102, 241, 0.3)' : '0 2px 8px rgba(0,0,0,0.1)'
                        }}>
                          {message.text}
                          
                          {/* Rating Buttons */}
                          {message.type === 'ai' && !message.isStreaming && (
                            <div style={{ 
                              display: 'flex', 
                              gap: '8px', 
                              marginTop: '12px'
                            }}>
                              <button
                                onClick={() => rateResponse(message.id, 'like')}
                                style={{
                                  width: '28px',
                                  height: '28px',
                                  borderRadius: '8px',
                                  border: `1px solid ${colors.border}`,
                                  background: message.rating === 'like' ? colors.success : colors.surfaceLight,
                                  color: message.rating === 'like' ? colors.text : colors.textMuted,
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  transition: 'all 0.2s'
                                }}
                              >
                                <ThumbsUp size={12} />
                              </button>
                              
                              <button
                                onClick={() => rateResponse(message.id, 'dislike')}
                                style={{
                                  width: '28px',
                                  height: '28px',
                                  borderRadius: '8px',
                                  border: `1px solid ${colors.border}`,
                                  background: message.rating === 'dislike' ? colors.error : colors.surfaceLight,
                                  color: message.rating === 'dislike' ? colors.text : colors.textMuted,
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  transition: 'all 0.2s'
                                }}
                              >
                                <ThumbsDown size={12} />
                              </button>
                            </div>
                          )}
                          
                          {/* Typing Indicator */}
                          {message.isStreaming && (
                            <div style={{ display: 'flex', gap: '4px', marginTop: '8px' }}>
                              {[0, 1, 2].map(i => (
                                <div
                                  key={i}
                                  style={{
                                    width: '6px',
                                    height: '6px',
                                    borderRadius: '50%',
                                    background: colors.primary,
                                    animation: `bounce 1.4s infinite ${i * 0.2}s`
                                  }}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>

              {/* Input Area */}
              <div style={{
                padding: '20px',
                borderTop: `1px solid ${colors.border}`,
                background: colors.surface,
                flexShrink: 0
              }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your medical question here..."
                    disabled={isLoading || !isConnected}
                    style={{
                      flex: 1,
                      padding: '14px 16px',
                      border: `1px solid ${colors.border}`,
                      borderRadius: '12px',
                      outline: 'none',
                      fontSize: '14px',
                      background: colors.surfaceLight,
                      color: colors.text,
                      transition: 'all 0.2s'
                    }}
                    onFocus={(e) => {
                      e.target.style.background = colors.background;
                      e.target.style.borderColor = colors.primary;
                    }}
                    onBlur={(e) => {
                      e.target.style.background = colors.surfaceLight;
                      e.target.style.borderColor = colors.border;
                    }}
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!inputMessage.trim() || isLoading || !isConnected}
                    style={{
                      width: '48px',
                      height: '48px',
                      background: `linear-gradient(135deg, ${colors.primary}, ${colors.primaryLight})`,
                      color: colors.text,
                      border: 'none',
                      borderRadius: '12px',
                      cursor: inputMessage.trim() ? 'pointer' : 'not-allowed',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.2s',
                      opacity: inputMessage.trim() ? 1 : 0.6
                    }}
                  >
                    <Send size={18} />
                  </button>
                </div>
                <div style={{ textAlign: 'center', marginTop: '12px' }}>
                  <span style={{ fontSize: '11px', color: colors.textMuted, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                    <Shield size={10} />
                    ⚕️ This assistant does not replace professional medical consultation
                  </span>
                </div>
              </div>
            </>
          )}
        </div>
      ) : (
        /* Floating Button */
        <div
          onMouseDown={handleMouseDown}
          onClick={toggleChat}
          style={{
            width: '70px',
            height: '70px',
            borderRadius: '18px',
            background: `linear-gradient(135deg, ${colors.primary}, ${colors.primaryLight})`,
            color: colors.text,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: isDragging ? 'grabbing' : 'pointer',
            boxShadow: `0 20px 40px rgba(99, 102, 241, 0.4)`,
            border: `2px solid rgba(255,255,255,0.2)`,
            fontSize: '28px',
            transition: isDragging ? 'none' : 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
            userSelect: 'none',
            position: 'relative',
            transform: isDragging ? 'scale(1.05) rotate(5deg)' : 'scale(1) rotate(0deg)'
          }}
        >
          <Bot size={28} />
          
          {/* Connection Status */}
          {isConnected && (
            <div style={{
              position: 'absolute',
              top: '8px',
              right: '8px',
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: colors.success,
              border: `2px solid ${colors.surface}`,
              boxShadow: '0 2px 8px rgba(16, 185, 129, 0.4)',
              animation: 'pulse 2s ease-in-out infinite'
            }} />
          )}
          
          {/* Message Count */}
          {messages.length > 1 && (
            <div style={{
              position: 'absolute',
              top: '6px',
              left: '6px',
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              background: colors.accent,
              color: colors.background,
              fontSize: '10px',
              fontWeight: 'bold',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: `2px solid ${colors.surface}`,
              boxShadow: '0 2px 8px rgba(245, 158, 11, 0.4)'
            }}>
              {messages.filter(m => m.type === 'user').length}
            </div>
          )}
        </div>
      )}

      <style>
        {`
          @keyframes bounce {
            0%, 80%, 100% { 
              transform: scale(0.8);
              opacity: 0.5;
            }
            40% { 
              transform: scale(1);
              opacity: 1;
            }
          }
          
          @keyframes pulse {
            0%, 100% { 
              opacity: 1;
              transform: scale(1);
            }
            50% { 
              opacity: 0.7;
              transform: scale(1.1);
            }
          }
        `}
      </style>
    </div>
  );
};

export default FloatingChatBubble;