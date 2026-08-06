import { useState, useRef, useEffect } from 'react';
import { Send, Ghost } from 'lucide-react';
import './App.css';

function App() {
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello. I'm here to help you find topics to talk about.", sender: 'bot', isCreepy: false }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue;
    const userMessage = {
      id: Date.now(),
      text: userText,
      sender: 'user',
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      // Build conversation history for the API
      const conversationHistory = messages.map(msg => ({
        role: msg.sender === 'bot' ? 'assistant' : 'user',
        content: msg.text
      }));

      // Add the new user message
      conversationHistory.push({ role: 'user', content: userText });

      // Call our secure Vercel Serverless Function
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: conversationHistory.slice(-10) // Only send the last 10 messages for context
        }),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      const responseText = data.response;
      
      // Randomly assign the creepy typography class to some responses to keep the visual oddity
      const isCreepy = Math.random() > 0.5;

      const botMessage = {
        id: Date.now() + 1,
        text: responseText,
        sender: 'bot',
        isCreepy: isCreepy
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error("Error communicating with API:", error);
      const errorMessage = {
        id: Date.now() + 1,
        text: "The connection to the other side was lost...",
        sender: 'bot',
        isCreepy: true
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="app-container">
      <header className="chat-header">
        <div className="header-title">
          <Ghost size={24} color="#1a1a1a" strokeWidth={1.5} />
          EerieBot
        </div>
        <div className="status-dot" title="Online"></div>
      </header>

      <main className="chat-messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`message-wrapper ${msg.sender} ${msg.isCreepy ? 'bot-creepy' : ''}`}>
            <div className="message-bubble">
              {msg.text}
            </div>
            <div className="message-time">
              {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="typing-indicator">
            <div className="typing-dot"></div>
            <div className="typing-dot"></div>
            <div className="typing-dot"></div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      <form className="chat-input-container" onSubmit={handleSend}>
        <div className="chat-input-wrapper">
          <input
            type="text"
            className="chat-input"
            placeholder="Type a message..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isTyping}
            autoFocus
          />
          <button type="submit" className="send-button" disabled={!inputValue.trim() || isTyping}>
            <Send size={18} />
          </button>
        </div>
      </form>
    </div>
  );
}

export default App;
