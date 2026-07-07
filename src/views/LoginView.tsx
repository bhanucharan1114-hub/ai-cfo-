import { useState } from 'react';
import { Wallet, Loader2 } from 'lucide-react';
import { setLocalUser } from '../lib/localStore.ts';

export function LoginView({ onLogin }: { onLogin: () => void }) {
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    
    setLoading(true);
    setTimeout(() => {
      setLocalUser(name);
      onLogin();
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 blur-[100px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-secondary/20 blur-[100px] rounded-full pointer-events-none" />

      <div className="glass-panel p-10 max-w-md w-full relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20 mb-6">
            <Wallet className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">AI-CFO</h1>
          <p className="text-gray-400 text-center">Video Demo Login</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <input 
              type="text" 
              placeholder="Enter your name" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder-gray-400 focus:outline-none focus:border-primary/50 transition-colors"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading || !name.trim()}
            className="w-full glass-button flex items-center justify-center gap-3 py-3 px-4 rounded-xl text-white font-medium hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Enter App'}
          </button>
        </form>
      </div>
    </div>
  );
}
