import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Coffee, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export default function AiChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: "नमस्ते! Welcome to **The Caffeine Bar**! ☕✨ I am your **Caffeine Buddy** (आपका बैरिएस्ता साथी). How can I assist you today? आप मुझसे मेनू, वाईफ़ाई, टेबल रिजर्वेशन या **Offline Cash Payments** के बारे में पूछ सकते हैं!"
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = { role: 'user', content: text };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updatedMessages })
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
      } else {
        setMessages(prev => [
          ...prev,
          { role: 'assistant', content: "मुझे खेद है, कुछ तकनीकी समस्या आ गई है। कृपया पुनः प्रयास करें। (Apologies, I encountered an issue. Please try again!)" }
        ]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: "कनेक्शन समस्या! कृपया अपना इंटरनेट कनेक्शन जांचें। (Connection issue! Please verify your setup.)" }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSuggestionClick = (suggestionText: string) => {
    handleSendMessage(suggestionText);
  };

  // Safe simple parser to render basic markdown bold (`**text**`), linebreaks, lists
  const formatMessageContent = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, lineIdx) => {
      // Check for list items starting with '-'
      const isListItem = line.trim().startsWith('-');
      const cleanLine = isListItem ? line.trim().slice(1).trim() : line;

      // Match markdown bold **text**
      const parts = [];
      let currentIdx = 0;
      const boldRegex = /\*\*(.*?)\*\*/g;
      let match;

      while ((match = boldRegex.exec(cleanLine)) !== null) {
        if (match.index > currentIdx) {
          parts.push(cleanLine.substring(currentIdx, match.index));
        }
        parts.push(
          <strong key={match.index} className="font-extrabold text-[#2C1E16]">
            {match[1]}
          </strong>
        );
        currentIdx = boldRegex.lastIndex;
      }

      if (currentIdx < cleanLine.length) {
        parts.push(cleanLine.substring(currentIdx));
      }

      const renderedLine = parts.length > 0 ? parts : cleanLine;

      if (isListItem) {
        return (
          <li key={lineIdx} className="ml-4 list-disc pl-1 text-[13px] text-[#3E2723]/90 leading-relaxed font-sans">
            {renderedLine}
          </li>
        );
      }

      return (
        <p key={lineIdx} className="text-[13px] text-[#3E2723]/95 leading-relaxed font-sans min-h-[0.5rem]">
          {renderedLine}
        </p>
      );
    });
  };

  const suggestions = [
    { label: "🥐 Menu Specialties", text: "What are your menu specialties?" },
    { label: "💵 Offline Cash Pay", text: "How does offline cash payment work?" },
    { label: "🗓️ Book a Table", text: "How can I book local reservations?" },
    { label: "🌐 WiFi & Desks", text: "Do you have free WiFi and workspaces?" }
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans flex flex-col items-end">
      
      {/* Dynamic Chatbot Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 70, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 350, damping: 28 }}
            className="w-[340px] sm:w-[380px] h-[520px] bg-[#FFFBF4] rounded-3xl border border-[#C68B59]/30 shadow-2xl flex flex-col overflow-hidden mb-4 relative"
          >
            {/* Header */}
            <div className="bg-[#2C1E16] text-[#FFF8E7] px-4 py-4 border-b border-[#C68B59]/20 flex items-center justify-between relative">
              <div className="flex items-center gap-2.5">
                <div className="bg-[#C68B59]/20 p-1.5 rounded-xl border border-[#C68B59]/30 relative">
                  <Coffee className="w-5 h-5 text-[#C68B59]" />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#8CA96B] rounded-full border-2 border-[#2C1E16]" />
                </div>
                <div>
                  <h3 className="font-serif text-sm font-bold tracking-wide flex items-center gap-1">
                    Caffeine Buddy <Sparkles className="w-3.5 h-3.5 text-[#C68B59]" />
                  </h3>
                  <p className="text-[10px] text-[#F5E6D3]/60 font-medium">बैरिएस्ता साथी • Online</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-3.5 shadow-xs border ${
                      msg.role === 'user'
                        ? 'bg-[#C68B59] text-white border-[#C68B59]/20'
                        : 'bg-white text-[#3E2723] border-[#C68B59]/10'
                    }`}
                  >
                    <div className="space-y-1.5">
                      {msg.role === 'user' ? (
                        <p className="text-[13px] leading-relaxed font-sans">{msg.content}</p>
                      ) : (
                        formatMessageContent(msg.content)
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white rounded-2xl p-4 shadow-xs border border-[#C68B59]/15 flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-[#C68B59] rounded-full animate-bounce delay-0" />
                    <span className="w-2 h-2 bg-[#C68B59]/70 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="w-2 h-2 bg-[#C68B59]/40 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Recommendation Suggestions */}
            <div className="px-4 py-2 border-t border-[#C68B59]/10 bg-[#FFF9ED] flex flex-wrap gap-1.5 justify-start">
              {suggestions.map((sug, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestionClick(sug.text)}
                  className="bg-white hover:bg-[#C68B59]/10 border border-[#C68B59]/20 text-[11px] text-[#3E2723]/80 rounded-full px-2.5 py-1 font-medium transition-all cursor-pointer shadow-2xs hover:border-[#C68B59]/40"
                >
                  {sug.label}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputValue);
              }}
              className="p-3 bg-white border-t border-[#C68B59]/15 flex gap-2 items-center"
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask your coffee assistant... (यहाँ लिखें...)"
                className="flex-1 bg-[#FFFBF4] border border-[#C68B59]/20 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#C68B59] font-sans text-[#2C1E16]"
              />
              <button
                type="submit"
                disabled={!inputValue.trim()}
                className={`p-2 rounded-xl transition-all ${
                  inputValue.trim()
                    ? 'bg-[#C68B59] hover:bg-[#2C1E16] text-white cursor-pointer shadow-sm'
                    : 'bg-[#C68B59]/20 text-white/50 cursor-not-allowed'
                }`}
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Trigger button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="bg-[#2C1E16] hover:bg-[#C68B59] text-[#FFF8E7] p-4 rounded-full shadow-2xl border border-[#C68B59]/40 flex items-center justify-center relative transition-all group cursor-pointer"
        style={{ width: '56px', height: '56px' }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -45, scale: 0.8 }}
              animate={{ rotate: 0, scale: 1 }}
              exit={{ rotate: 45, scale: 0.8 }}
              transition={{ duration: 0.2 }}
            >
              <X className="w-6 h-6" />
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ rotate: 45, scale: 0.8 }}
              animate={{ rotate: 0, scale: 1 }}
              exit={{ rotate: -45, scale: 0.8 }}
              transition={{ duration: 0.2 }}
              className="relative"
            >
              <MessageSquare className="w-6 h-6 group-hover:scale-105 transition-transform" />
              <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C68B59] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#C68B59]"></span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

    </div>
  );
}
