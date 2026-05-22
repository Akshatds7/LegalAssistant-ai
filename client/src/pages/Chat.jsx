import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Mic, MicOff, Volume2, Square } from 'lucide-react';
import api from '../services/api';

const Chat = () => {
  const { documentId } = useParams();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const analysisTriggered = useRef(false);

  const fetchChatHistory = useCallback(async () => {
    try {
      const res = await api.get(`/chat/${documentId}`);
      setMessages(res.data);
      
      // If no history and we have a document, trigger auto-analysis
      if (res.data.length === 0 && documentId && !analysisTriggered.current) {
        analysisTriggered.current = true;
        handleSend(null, "Please analyze this document and provide a summary, key details, legal insights, and suggested actions.");
      }
    } catch (err) {
      console.error('Failed to fetch history', err);
    }
  }, [documentId]);

  useEffect(() => {
    if (documentId) {
      fetchChatHistory();
    }
  }, [documentId, fetchChatHistory]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (e, directMessage) => {
    if (e) e.preventDefault();
    const userMessage = directMessage || input;
    if (!userMessage.trim()) return;

    if (!directMessage) setInput('');
    
    // Only show in UI if it's a real user message (not the hidden auto-analysis prompt)
    if (!directMessage) {
      setMessages((prev) => [...prev, { message: userMessage, sender: 'USER' }]);
    }
    
    setLoading(true);

    try {
      const res = await api.post('/chat', { documentId, message: userMessage });
      setMessages((prev) => [...prev, { message: res.data.reply, sender: 'AI' }]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [...prev, { message: 'Sorry, I encountered an error.', sender: 'AI' }]);
    } finally {
      setLoading(false);
    }
  };

  // Voice Input (Speech to Text)
  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        alert('Your browser does not support Speech Recognition.');
        return;
      }
      
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.lang = 'en-IN';
      recognitionRef.current.interimResults = false;
      
      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
      };
      
      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setIsRecording(false);
      };
      
      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  // Text to Speech
  const readOutLoud = (text) => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-IN';
    utterance.rate = 0.9; // Slightly slower for clarity
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  return (
    <div className="flex flex-col h-screen bg-transparent">
      {/* Header */}
      <header className="border-b border-white/10 p-4 flex items-center justify-between z-20 backdrop-blur-sm">
        <div className="flex items-center gap-4 w-full">
          <button
            onClick={() => {
              stopSpeaking();
              navigate('/');
            }}
            className="p-2 hover:bg-white/5 rounded-full transition-colors border border-transparent hover:border-white/10"
          >
            <ArrowLeft className="text-white/70" size={18} />
          </button>
          
          <div className="flex-1 text-center">
            <h1 className="font-bold text-lg tracking-tight uppercase">
              {documentId ? 'Secure Analysis' : 'General Assistant'}
            </h1>
            <p className="text-[10px] text-brand-500 font-mono tracking-widest uppercase">
              Deterministic Legal Intelligence
            </p>
          </div>

          <div className="w-10">
            {isSpeaking && (
              <button 
                onClick={stopSpeaking}
                className="p-2 bg-red-500/20 text-red-500 rounded-full border border-red-500/30 animate-pulse"
              >
                <Square size={14} fill="currentColor" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 scroll-smooth">
        <div className="max-w-4xl mx-auto space-y-8">
          {messages.length === 0 && !loading && (
            <div className="text-center py-20 animate-in fade-in duration-1000">
              <div className="w-20 h-20 glass rounded-full flex items-center justify-center mx-auto mb-6">
                <Mic className="text-brand-500" size={32} />
              </div>
              <h2 className="text-2xl font-bold mb-2">Initializing AI Pipeline</h2>
              <p className="text-white/50 font-mono text-sm">Awaiting legal data injection...</p>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.sender === 'USER' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-4 duration-500`}
            >
              <div
                className={`max-w-[85%] md:max-w-[75%] rounded-lg p-6 relative group transition-all ${
                  msg.sender === 'USER'
                    ? 'bg-white/5 border border-white/10 text-white rounded-tr-none'
                    : 'glass text-white/90 rounded-tl-none'
                }`}
              >
                <div className={`prose prose-invert max-w-none whitespace-pre-wrap leading-relaxed ${msg.sender === 'AI' ? 'mono text-sm' : 'text-base'}`}>
                  {msg.message}
                </div>
                
                {msg.sender === 'AI' && (
                  <div className="mt-4 flex items-center gap-4 border-t border-white/10 pt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => readOutLoud(msg.message)}
                      className={`flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider px-3 py-1 rounded-full border transition-all ${
                        isSpeaking ? 'bg-red-500/20 border-red-500 text-red-500' : 'bg-white/5 border-white/20 text-white/50 hover:text-white hover:border-white'
                      }`}
                    >
                      {isSpeaking ? <><Square size={10} fill="currentColor" /> Stop Voice</> : <><Volume2 size={10} /> Play Analysis</>}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          
          {loading && (
            <div className="flex justify-start animate-pulse">
              <div className="glass rounded-lg rounded-tl-none p-6 flex gap-3 items-center border-brand-500/30">
                <div className="flex gap-1">
                  <div className="w-1 h-4 bg-brand-500 animate-bounce" />
                  <div className="w-1 h-4 bg-brand-500 animate-bounce delay-75" />
                  <div className="w-1 h-4 bg-brand-500 animate-bounce delay-150" />
                </div>
                <span className="text-xs font-mono uppercase tracking-widest text-brand-500">Processing Sub-Millisecond Analysis</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="p-6 md:p-10 z-20">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={(e) => handleSend(e)} className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-brand-500 to-blue-600 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-1000 group-focus-within:opacity-40"></div>
            <div className="relative glass rounded-xl flex items-center p-1 border-white/20">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Enter legal query for deterministic evaluation..."
                className="flex-1 bg-transparent pl-5 pr-12 py-4 text-white placeholder-white/30 outline-none font-sans"
                disabled={loading}
              />
              <div className="flex items-center gap-2 pr-2">
                <button
                  type="button"
                  onClick={toggleRecording}
                  className={`p-3 rounded-lg transition-all ${
                    isRecording 
                      ? 'bg-red-500 text-white animate-pulse' 
                      : 'text-white/40 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
                </button>
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="bg-white text-black p-3 rounded-lg hover:bg-brand-500 hover:text-white disabled:bg-white/10 disabled:text-white/20 transition-all flex items-center justify-center"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </form>
          <div className="flex justify-between items-center mt-4 px-2">
            <span className="text-[9px] font-mono text-white/30 uppercase tracking-[0.2em]">
              Hardware Accelerated Analysis
            </span>
            <span className="text-[9px] font-mono text-white/30 uppercase tracking-[0.2em]">
              v1.0.4-India
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Chat;
