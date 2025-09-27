import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const ChatUI = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [botTyping, setBotTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, botTyping]);

  const sendMessage = async () => {
    if (!input) return;

    const userMessage = { sender: 'user', text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');

    try {
      setBotTyping(true);

      const res = await axios.post('http://localhost:5000/api/chat', { question: input });
      const botAnswer = res.data.answer;

      let displayedText = '';
      for (let i = 0; i < botAnswer.length; i++) {
        displayedText += botAnswer[i];
        setMessages((prev) => [
          ...prev.filter((m) => m.sender !== 'bot-temp'),
          { sender: 'bot-temp', text: displayedText },
        ]);
        await new Promise((r) => setTimeout(r, 20)); 
      }

      setMessages((prev) => [
        ...prev.filter((m) => m.sender !== 'bot-temp'),
        { sender: 'bot', text: botAnswer },
      ]);
    } catch (err) {
      setMessages((prev) => [...prev, { sender: 'bot', text: 'Sorry, something went wrong.' }]);
    } finally {
      setBotTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') sendMessage();
  };

  return (
    <div
      style={{
        width: '450px',
        margin: 'auto',
        marginTop: '50px',
        fontFamily: 'Arial, sans-serif',
      }}
    >
      <div
        style={{
          border: '2px solid #ddd',
          borderRadius: '15px',
          padding: '15px',
          height: '500px',
          overflowY: 'auto',
          backgroundColor: '#f5f5f5',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        {messages.map((msg, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
            }}
          >
            <span
              style={{
                maxWidth: '70%',
                padding: '10px 15px',
                borderRadius: '20px',
                backgroundColor: msg.sender === 'user' ? '#d1e7dd' : '#ffe5e0',
                boxShadow: '0px 2px 6px rgba(0,0,0,0.1)',
                wordBreak: 'break-word',
                fontSize: '15px',
                lineHeight: '1.4',
                transition: 'all 0.2s',
              }}
            >
              {msg.text}
            </span>
          </div>
        ))}
        {botTyping && (
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <span
              style={{
                maxWidth: '70%',
                padding: '10px 15px',
                borderRadius: '20px',
                backgroundColor: '#ffe5e0',
                boxShadow: '0px 2px 6px rgba(0,0,0,0.1)',
                fontStyle: 'italic',
                color: '#555',
              }}
            >
              Typing...
            </span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder="Type your question..."
        style={{
          width: '100%',
          padding: '12px',
          marginTop: '10px',
          borderRadius: '10px',
          border: '1px solid #ccc',
          fontSize: '15px',
        }}
      />
      <button
        onClick={sendMessage}
        style={{
          width: '100%',
          padding: '12px',
          marginTop: '5px',
          borderRadius: '10px',
          border: 'none',
          backgroundColor: '#4CAF50',
          color: 'white',
          fontWeight: 'bold',
          fontSize: '15px',
          cursor: 'pointer',
          transition: 'background-color 0.2s',
        }}
        onMouseOver={(e) => (e.target.style.backgroundColor = '#45a049')}
        onMouseOut={(e) => (e.target.style.backgroundColor = '#4CAF50')}
      >
        Send
      </button>
    </div>
  );
};

export default ChatUI;
