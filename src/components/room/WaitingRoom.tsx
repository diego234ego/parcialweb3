'use client';
import { useState } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { socketInstance } from '@/hooks/useSocket';
import Chat from '@/components/game/Chat';

export default function WaitingRoom() {
  const room = useGameStore(s => s.room);
  const user = useGameStore(s => s.user);
  const clearRoom = useGameStore(s => s.clearRoom);
  const [copied, setCopied] = useState(false);

  if (!room) return null;

  const me = room.players.find(p =>
    p.id === socketInstance?.id || p.username === user?.username
  );
  const isHost = me?.isHost || false;
  const allReady = room.players.every(p => p.isReady);

  function copyCode() {
    navigator.clipboard.writeText(room!.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function setReady() {
    socketInstance?.emit('player:ready');
  }

  function startGame() {
    socketInstance?.emit('room:start');
  }

  function leaveRoom() {
    socketInstance?.emit('room:leave');
    clearRoom();
  }

  const categoryIcons: Record<string, string> = {
    mixed: '🎲', programming: '💻', videogames: '🎮',
    anime: '⛩️', general: '🌍', math: '📐', movies: '🎬',
  };

  return (
    <div className="min-h-screen bg-gray-950 p-4 flex flex-col lg:flex-row gap-4 max-w-6xl mx-auto">
      {/* Main panel */}
      <div className="flex-1">
        {/* Header */}
        <div className="bg-gray-900 rounded-2xl p-6 mb-4 border border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-white font-black text-2xl">Waiting Room</h2>
              <p className="text-gray-400 text-sm mt-1">
                {categoryIcons[room.category ?? 'mixed']} {room.category ? room.category.charAt(0).toUpperCase() + room.category.slice(1) : ''} &bull; {room.totalQuestions} questions
              </p>
            </div>
            <button onClick={leaveRoom} className="text-gray-500 hover:text-red-400 transition text-sm">
              Leave
            </button>
          </div>

          {/* Room code */}
          <div className="bg-gray-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-xs uppercase tracking-wider mb-1">Room Code</p>
              <p className="text-white font-mono text-3xl font-black tracking-widest">{room.code}</p>
            </div>
            <button
              onClick={copyCode}
              className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-xl text-sm font-medium transition"
            >
              {copied ? '✓ Copied!' : 'Copy'}
            </button>
          </div>
        </div>

        {/* Players */}
        <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 mb-4">
          <h3 className="text-gray-400 text-xs uppercase tracking-wider mb-4">
            Players ({room.players.length}/{room.maxPlayers})
          </h3>
          <div className="space-y-3">
            {room.players.map(p => (
              <div key={p.id} className="flex items-center gap-3 bg-gray-800 rounded-xl px-4 py-3">
                <span className="text-2xl">{p.avatar}</span>
                <div className="flex-1">
                  <p className="text-white font-semibold">
                    {p.username}
                    {p.isHost && <span className="ml-2 text-yellow-400 text-xs">HOST</span>}
                  </p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                  p.isReady ? 'bg-green-500/20 text-green-400' : 'bg-gray-700 text-gray-400'
                }`}>
                  {p.isReady ? 'Ready' : 'Waiting...'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          {!me?.isReady && (
            <button
              onClick={setReady}
              className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-4 rounded-xl text-lg transition"
            >
              I&apos;m Ready!
            </button>
          )}

          {isHost && (
            <button
              onClick={startGame}
              disabled={room.players.length < 1}
              className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white font-bold py-4 rounded-xl text-lg transition"
            >
              Start Game {!allReady && `(${room.players.filter(p => p.isReady).length}/${room.players.length} ready)`}
            </button>
          )}

          {!isHost && me?.isReady && (
            <div className="text-center text-gray-400 py-4">
              Waiting for host to start the game...
            </div>
          )}
        </div>
      </div>

      {/* Chat sidebar */}
      <div className="w-full lg:w-80">
        <Chat />
      </div>
    </div>
  );
}
