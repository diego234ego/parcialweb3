'use client';
import { useState, useRef, useEffect } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { socketInstance } from '@/hooks/useSocket';

export default function Chat() {
  const room = useGameStore(s => s.room);
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [room?.messages]);

  function send(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    socketInstance?.emit('chat:message', text.trim());
    setText('');
  }

  const messages = room?.messages || [];

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl flex flex-col h-80 lg:h-full">
      <div className="px-4 py-3 border-b border-gray-800">
        <h3 className="text-white font-bold text-sm">💬 Room Chat</h3>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 min-h-0">
        {messages.length === 0 && (
          <p className="text-gray-600 text-xs text-center mt-4">No messages yet. Say hi!</p>
        )}
        {messages.map(msg => (
          <div key={msg.id} className="flex gap-2 items-start">
            <span className="text-lg flex-shrink-0">{msg.avatar}</span>
            <div className="min-w-0">
              <p className="text-purple-400 text-xs font-medium leading-none mb-1">{msg.username}</p>
              <p className="text-gray-300 text-sm break-words leading-snug">{msg.text}</p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send} className="p-3 border-t border-gray-800 flex gap-2">
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Message..."
          maxLength={200}
          className="flex-1 bg-gray-800 text-white text-sm rounded-xl px-3 py-2 outline-none border border-gray-700 focus:border-purple-500 transition min-w-0"
        />
        <button
          type="submit"
          className="bg-purple-600 hover:bg-purple-500 text-white px-3 py-2 rounded-xl transition flex-shrink-0"
        >
          →
        </button>
      </form>
    </div>
  );
}
