import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, Sparkles, AlertCircle, RefreshCw, X, Radio } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { sendChatMessage } from '../lib/api';
import { DepthCard, Rise3D } from './effects/Depth3D';

const MAX_TEXTAREA_HEIGHT = 80;
const NEAR_BOTTOM_THRESHOLD = 80;

export default function ChatbotSection({ caseData, explanationData }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hello! I am the AortaFinder Assistant. You can ask me questions about the current patient's chest X-ray detection results: including risk type, confidence percentage, diagnosed condition, and recommended medical/preventative precautions. Please note: I cannot answer general technical questions about specific neural network models, developer topics, or generic themes unrelated to this clinical finding."
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const chatMessagesRef = useRef(null);
  const textareaRef = useRef(null);
  const isNearBottomRef = useRef(true);
  const prevMessageCountRef = useRef(messages.length);
  const abortControllerRef = useRef(null);

  const suggestedQuestions = [
    "What is my risk level?",
    "What is the detection confidence score?",
    "What medical precautions should I follow?",
    "Tell me about this detection result"
  ];

  const scrollToBottom = () => {
    if (chatMessagesRef.current) {
      chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
    }
  };

  const handleMessagesScroll = () => {
    const el = chatMessagesRef.current;
    if (!el) return;
    isNearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM_THRESHOLD;
  };

  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    const userJustSent = messages.length > prevMessageCountRef.current && lastMessage?.role === 'user';
    if (userJustSent || isNearBottomRef.current) {
      scrollToBottom();
      isNearBottomRef.current = true;
    }
    prevMessageCountRef.current = messages.length;
  }, [messages, loading]);

  // Auto-resize the textarea to fit content, up to MAX_TEXTAREA_HEIGHT.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`;
  }, [inputValue]);

  useEffect(() => {
    if (caseData) {
      abortControllerRef.current?.abort();
      const pid = caseData.patientId || caseData.name || 'Active Case';
      setMessages([
        {
          role: 'assistant',
          content: `Hello! Diagnostic details for Case ${pid} are loaded. Ready to answer questions about these findings: including risk levels, confidence scores, medical precautions, and whether an enlarged aorta was detected.`
        }
      ]);
      setError(null);
      setLoading(false);
    }
  }, [caseData]);

  useEffect(() => {
    return () => abortControllerRef.current?.abort();
  }, []);

  const handleSend = async (textToSend) => {
    const text = textToSend || inputValue.trim();
    if (!text) return;

    // Clear user input
    if (!textToSend) setInputValue('');
    setError(null);

    const userMessage = { role: 'user', content: text };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await sendChatMessage(updatedMessages, caseData, explanationData, controller.signal);
      setMessages([...updatedMessages, { role: 'assistant', content: response.answer }]);
    } catch (err) {
      if (err.name === 'AbortError') return;
      console.error(err);
      setError({ message: "Failed to fetch response. Make sure the backend server is running.", retryText: text });
    } finally {
      if (abortControllerRef.current === controller) {
        setLoading(false);
        textareaRef.current?.focus();
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleResetChat = () => {
    abortControllerRef.current?.abort();
    setLoading(false);
    setMessages([
      {
        role: 'assistant',
        content: "Chat history cleared. Ready to answer questions on current risk type, confidence score, precautions, and detection details."
      }
    ]);
    setError(null);
  };

  return (
    <section id="chatbot-section" className="py-12 bg-slate-100 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title */}
        <Rise3D className="text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-lg bg-blue-100 text-blue-900 text-xs font-semibold mb-2">
            <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
            <span>Intelligent Medical Assistant</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Ask AortaFinder AI Chatbot
          </h2>
          <p className="text-slate-600 text-sm mt-1">
            Get instant clarifications on patient risk diagnostics, confidence percentages, and recommended precautions.
          </p>
        </Rise3D>

        {/* Chat Interface Layout — tilt disabled (tilt=0) so typing/scrolling stays crisp; depth kept via shadow/lift */}
        <div className="max-w-4xl mx-auto [perspective:1600px]">
        <DepthCard tilt={0} lift={8} className="overflow-hidden flex flex-col h-[700px]">
          
          {/* Chat Header Status */}
          <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
            <div className="flex items-center space-x-3">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
              <div>
                <h4 className="text-sm font-bold tracking-wide">AortaFinder AI Copilot</h4>
                <p className="text-[10px] text-slate-400 font-medium">mixtral-8x7b • Domain-Restricted System Mode</p>
              </div>
            </div>
            
            <button
              onClick={handleResetChat}
              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors duration-150 flex items-center space-x-1 text-xs"
              title="Reset Chat"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Chat</span>
            </button>
          </div>

          {/* Messages Log area */}
          <div
            ref={chatMessagesRef}
            onScroll={handleMessagesScroll}
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            aria-label="Chat conversation with AortaFinder AI Copilot"
            className="flex-grow min-h-0 p-6 overflow-y-auto bg-slate-50/50 space-y-4"
          >
            <AnimatePresence initial={false}>
              {messages.map((msg, index) => {
                const isAssistant = msg.role === 'assistant';
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`flex items-start ${isAssistant ? 'justify-start' : 'justify-end'} space-x-3`}
                  >
                    {isAssistant && (
                      <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-sm border border-blue-500 font-bold overflow-hidden flex-shrink-0 mt-0.5">
                        <Sparkles className="w-4 h-4 text-white" />
                      </div>
                    )}
                    
                    <div className={`p-4 rounded-2xl max-w-[85%] text-sm shadow-sm leading-relaxed ${
                      isAssistant 
                        ? 'bg-white border border-slate-200 text-slate-800 rounded-tl-none' 
                        : 'bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-tr-none'
                    }`}>
                      {msg.content.split('\n').map((paragraph, i) => (
                        <p key={i} className={i > 0 ? 'mt-2' : ''}>
                          {paragraph}
                        </p>
                      ))}
                    </div>

                    {!isAssistant && (
                      <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 border border-indigo-200 flex items-center justify-center font-bold font-mono text-xs flex-shrink-0 mt-0.5">
                        DR
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {/* Loading / Typing indicator */}
            {loading && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start space-x-3"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-sm border border-blue-500 font-bold flex-shrink-0">
                  <Sparkles className="w-4 h-4 text-white animate-spin" />
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-200 text-slate-500 text-sm shadow-sm rounded-tl-none flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </motion.div>
            )}

            {/* Error Indicator inside message frame */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                role="alert"
                className="flex items-center justify-between space-x-2 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold"
              >
                <span className="flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>{error.message}</span>
                </span>
                <button
                  onClick={() => handleSend(error.retryText)}
                  className="flex-shrink-0 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold transition-colors"
                >
                  Retry
                </button>
              </motion.div>
            )}

          </div>

          {/* Quick-Click Suggestions Section */}
          <div className="bg-slate-50/80 px-6 py-3 border-t border-slate-200 flex flex-wrap gap-2 items-center">
            <span className="text-[10px] uppercase font-bold text-slate-500 font-mono flex items-center mr-1">
              <Radio className="w-3 h-3 text-blue-500 mr-1 animate-pulse" />
              Suggestions:
            </span>
            {suggestedQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q)}
                disabled={loading}
                className="bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-400 text-slate-700 hover:text-blue-800 text-xs font-medium px-3 py-1.5 rounded-full transition-all duration-150 shadow-sm disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Chat Field form */}
          <div className="p-4 bg-white border-t border-slate-200 flex items-center space-x-3">
            <textarea
              ref={textareaRef}
              rows="1"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              aria-label="Chat message"
              placeholder="Ask about current risk level, confidence score, follow-up actions, or precautions..."
              className="flex-grow bg-slate-50 hover:bg-slate-100/50 focus:bg-white resize-none border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 rounded-xl px-4 py-2.5 text-sm text-slate-800 placeholder-slate-400 shadow-inner outline-none transition-all duration-150 max-h-[80px] overflow-y-auto"
            />
            
            <button
              onClick={() => handleSend()}
              disabled={loading || !inputValue.trim()}
              className="p-3 bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-xl shadow-md hover:shadow-lg hover:from-blue-700 hover:to-indigo-800 transition-all duration-150 disabled:opacity-50 disabled:shadow-none flex items-center justify-center flex-shrink-0"
              title="Send Message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

        </DepthCard>
        </div>

      </div>
    </section>
  );
}
