'use client';

import { useEffect, useState } from 'react';

type Message = {
  role: 'caller' | 'agent';
  text: string;
  move?: string;
};

const API_BASE = '/api/backend';

export default function Home() {
  const [language, setLanguage] = useState('hinglish');
  const [input, setInput] = useState('');
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'agent',
      text: 'Namaste! AU Bank mein aapka swagat hai. Boliye, kya madad karoon?',
      move: 'ANSWER',
    },
  ]);
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/health`)
      .then((r) => setBackendOnline(r.ok))
      .catch(() => setBackendOnline(false));
  }, []);

  async function sendMessage(text: string) {
    if (!text.trim()) return;
    const userMsg: Message = { role: 'caller', text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: 'demo-session-1',
          text,
          language,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          role: 'agent',
          text: data.reply || 'No response from backend.',
          move: data.move || 'ANSWER',
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'agent',
          text: 'Backend unreachable. Start FastAPI on port 8000.',
          move: 'TRANSFER',
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function startVoice() {
    const SpeechRecognition =
      (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Web Speech API not supported in this browser. Use Chrome.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language === 'en' ? 'en-IN' : 'hi-IN';
    recognition.interimResults = false;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      sendMessage(transcript);
    };
    recognition.start();
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center p-6">
      <div className="w-full max-w-3xl space-y-6">
        <header className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-amber-400">
              Utha Lo · AU Bank Voice Agent
            </h1>
            <p className="text-sm text-slate-400">
              Multilingual Inbound Voice Assistant ·{' '}
              <span className="text-emerald-400 font-mono">SIMULATED</span> ·{' '}
              <span className={backendOnline ? 'text-emerald-400' : 'text-rose-400'}>
                {backendOnline === null ? 'Checking backend...' : backendOnline ? 'Backend Connected' : 'Backend Offline'}
              </span>
            </p>
          </div>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm"
          >
            <option value="hinglish">Hinglish</option>
            <option value="hi">Hindi</option>
            <option value="en">English (IN)</option>
            <option value="mr">Marathi</option>
            <option value="gu">Gujarati</option>
          </select>
        </header>

        <section className="bg-slate-900/70 border border-slate-800 rounded-xl p-4 h-96 overflow-y-auto space-y-3">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex flex-col ${m.role === 'caller' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm ${
                  m.role === 'caller'
                    ? 'bg-amber-500 text-slate-950 font-medium'
                    : 'bg-slate-800 text-slate-100'
                }`}
              >
                {m.text}
              </div>
              {m.move && (
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mt-1">
                  {m.move}
                </span>
              )}
            </div>
          ))}
          {loading && <p className="text-xs text-slate-400 animate-pulse">Thinking...</p>}
        </section>

        <div className="flex flex-wrap gap-2">
          {[
            'Senior citizen FD rate kya hai?',
            'Mera savings balance batao',
            'Mera debit card kho gaya, block karo',
            'Mujhe human agent se baat karni hai',
          ].map((preset) => (
            <button
              key={preset}
              onClick={() => sendMessage(preset)}
              className="text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-full px-3 py-1.5 transition"
            >
              {preset}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="flex gap-2"
        >
          <button
            type="button"
            onClick={startVoice}
            className={`px-4 py-2.5 rounded-lg font-medium text-sm transition ${
              listening
                ? 'bg-rose-600 text-white animate-pulse'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
          >
            {listening ? 'Listening...' : 'Call Utha Lo'}
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type or speak in English, Hindi, Hinglish..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-amber-400"
          />
          <button
            type="submit"
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-5 py-2.5 rounded-lg text-sm transition"
          >
            Send
          </button>
        </form>
      </div>
    </main>
  );
}
