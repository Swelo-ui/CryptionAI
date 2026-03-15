import { useState, useEffect } from "react";
import { insforge, hasInsforgeConfig } from "@/lib/insforge";
import { 
  LogOut, 
  Settings, 
  User, 
  Bell, 
  Moon, 
  Shield, 
  Mail, 
  Lock, 
  Loader2 
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function SettingsView() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    async function checkUser() {
      if (!insforge) {
        setLoading(false);
        return;
      }
      const { data: { session } } = await insforge.auth.getCurrentSession();
      setUser(session?.user ?? null);
      setLoading(false);
    }
    checkUser();
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!insforge) return;

    setAuthLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (isSignUp) {
        const { error } = await insforge.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        setSuccess("Account created! Please check your email to confirm.");
      } else {
        const { data, error } = await insforge.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        setUser(data?.user ?? null);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    if (!insforge) return;
    await insforge.auth.signOut();
    setUser(null);
  };

  if (!hasInsforgeConfig) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center">
        <Settings className="h-12 w-12 text-zinc-600 mb-4" />
        <h2 className="text-xl font-bold text-zinc-100 mb-2">Configuration Required</h2>
        <p className="text-zinc-500 max-w-md">
          Please configure your InsForge project credentials in the environment variables to enable authentication and settings.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 h-full overflow-y-auto max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-zinc-100 mb-8 flex items-center gap-3">
        <Settings className="h-6 w-6 text-indigo-500" />
        Settings & Account
      </h2>

      <div className="grid gap-8 md:grid-cols-2">
        {/* Account Section */}
        <div className="space-y-6">
          <div className="rounded-xl border border-white/5 bg-[#0c0c0e] p-6">
            <h3 className="text-lg font-medium text-zinc-200 mb-4 flex items-center gap-2">
              <User className="h-5 w-5 text-indigo-400" />
              Account
            </h3>

            {user ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 rounded-lg bg-white/5">
                  <div className="h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-lg">
                    {user.email?.[0].toUpperCase()}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-medium text-white truncate">{user.email}</p>
                    <p className="text-xs text-zinc-500">Free Plan</p>
                  </div>
                </div>
                
                <button
                  onClick={handleSignOut}
                  className="w-full flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            ) : (
              <form onSubmit={handleAuth} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-zinc-400">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-lg border border-white/10 bg-black/20 pl-9 pr-3 py-2 text-sm text-zinc-200 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs font-medium text-zinc-400">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-lg border border-white/10 bg-black/20 pl-9 pr-3 py-2 text-sm text-zinc-200 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {error && (
                  <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400">
                    {error}
                  </div>
                )}
                
                {success && (
                  <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400">
                    {success}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {authLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isSignUp ? "Create Account" : "Sign In"}
                </button>

                <div className="text-center text-xs text-zinc-500">
                  {isSignUp ? "Already have an account? " : "Don't have an account? "}
                  <button
                    type="button"
                    onClick={() => setIsSignUp(!isSignUp)}
                    className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2"
                  >
                    {isSignUp ? "Sign In" : "Sign Up"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Preferences Section */}
        <div className="space-y-6">
          <div className="rounded-xl border border-white/5 bg-[#0c0c0e] p-6">
            <h3 className="text-lg font-medium text-zinc-200 mb-4 flex items-center gap-2">
              <Settings className="h-5 w-5 text-indigo-400" />
              Preferences
            </h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400">
                    <Moon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-200">Dark Mode</p>
                    <p className="text-xs text-zinc-500">Always on for professional focus</p>
                  </div>
                </div>
                <div className="h-5 w-9 rounded-full bg-indigo-600 relative">
                  <div className="absolute right-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm" />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400">
                    <Bell className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-200">Notifications</p>
                    <p className="text-xs text-zinc-500">Get alerts for significant price moves</p>
                  </div>
                </div>
                <div className="h-5 w-9 rounded-full bg-zinc-700 relative">
                  <div className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm" />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400">
                    <Shield className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-zinc-200">Security</p>
                    <p className="text-xs text-zinc-500">Two-factor authentication (coming soon)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/5 bg-indigo-500/5 p-6">
            <h3 className="text-sm font-medium text-indigo-300 mb-2">Cryptrion AI Pro</h3>
            <p className="text-xs text-zinc-400 mb-4">
              Unlock advanced AI analysis, unlimited alerts, and premium market insights.
            </p>
            <button className="w-full rounded-lg bg-indigo-600/20 border border-indigo-500/30 px-4 py-2 text-xs font-medium text-indigo-300 hover:bg-indigo-600/30 transition-colors">
              Upgrade to Pro
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
