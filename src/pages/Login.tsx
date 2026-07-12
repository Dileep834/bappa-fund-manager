import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { auth, db } from '../lib/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import type { User } from '../types';
import { Logo } from '../components/Logo';
import { LogIn, Eye, EyeOff, User as UserIcon, Lock, IndianRupee, FileText, BarChart3, Users, ShieldCheck, Cloud, Zap, Heart } from 'lucide-react';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setError('');
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      let role = 'Viewer';
      if (userDoc.exists()) {
        role = userDoc.data().role;
      } else {
        const newUser: User = {
          id: user.uid,
          username: user.email || '',
          passwordHash: '',
          role: 'Viewer',
          companyId: 'default-company',
          mobileNo: '',
          status: 'Active',
          createdAt: new Date().toISOString()
        };
        await setDoc(doc(db, 'users', user.uid), newUser);
      }
      
      if (role === 'Superadmin') {
        navigate('/superadmin');
      } else if (role === 'Volunteer') {
        navigate('/collection');
      } else {
        navigate('/');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to sign in with Google');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError('');
      await login(username, password);
      // navigation handled by AuthContext or we can fetch user doc here
      const currentUser = auth.currentUser;
      if (currentUser) {
        const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if (userDoc.exists()) {
          const role = userDoc.data().role;
          if (role === 'Superadmin') {
            navigate('/superadmin');
          } else if (role === 'Volunteer') {
            navigate('/collection');
          } else {
            navigate('/');
          }
        }
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-slate-50 dark:bg-slate-900 font-sans lg:overflow-hidden">
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:flex-row lg:overflow-hidden">
        
        {/* Left Side - Hero Section */}
        <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden border-r border-orange-200/50 dark:border-slate-800">
          {/* Background Image */}
          <div className="absolute inset-0 z-0">
            <img src="/hero-bg.png" alt="Divine Ganesha" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-white/40 dark:from-slate-900/95 dark:via-slate-900/80 dark:to-slate-900/40"></div>
          </div>
          
          <div className="relative z-10 p-8 lg:p-12 flex flex-col justify-center h-full">
            <div className="text-center mb-6">
              <span className="text-orange-600 font-bold tracking-widest text-xs lg:text-sm flex items-center justify-center gap-2 drop-shadow-sm">
                <span className="w-4 h-px bg-orange-500"></span>
                ॥ श्री गणेशाय नमः ॥
                <span className="w-4 h-px bg-orange-500"></span>
              </span>
            </div>

            <div className="mb-6">
              <Logo size="lg" lightText={false} />
            </div>

            <p className="text-slate-700 dark:text-slate-300 text-base lg:text-lg mb-8 max-w-md leading-relaxed font-medium">
              Simplify Collections. Manage Transparently.<br/>Serve Devotees Better.
            </p>

            <div className="space-y-6">
              <div className="flex items-start gap-3 lg:gap-4">
                <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm flex items-center justify-center flex-shrink-0 text-orange-600 dark:text-orange-400 shadow-md border border-orange-100 dark:border-slate-700">
                  <IndianRupee className="w-5 h-5 lg:w-6 lg:h-6" />
                </div>
                <div>
                  <h3 className="text-slate-900 dark:text-white font-bold text-base lg:text-lg drop-shadow-sm">Smart Collections</h3>
                  <p className="text-slate-700 dark:text-slate-300 text-xs lg:text-sm font-medium">Track donations and collections in real-time.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 lg:gap-4">
                <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm flex items-center justify-center flex-shrink-0 text-blue-600 dark:text-blue-400 shadow-md border border-blue-100 dark:border-slate-700">
                  <FileText className="w-5 h-5 lg:w-6 lg:h-6" />
                </div>
                <div>
                  <h3 className="text-slate-900 dark:text-white font-bold text-base lg:text-lg drop-shadow-sm">Expense Management</h3>
                  <p className="text-slate-700 dark:text-slate-300 text-xs lg:text-sm font-medium">Manage expenses with clarity and control.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 lg:gap-4">
                <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm flex items-center justify-center flex-shrink-0 text-green-600 dark:text-green-400 shadow-md border border-green-100 dark:border-slate-700">
                  <BarChart3 className="w-5 h-5 lg:w-6 lg:h-6" />
                </div>
                <div>
                  <h3 className="text-slate-900 dark:text-white font-bold text-base lg:text-lg drop-shadow-sm">Beautiful Reports</h3>
                  <p className="text-slate-700 dark:text-slate-300 text-xs lg:text-sm font-medium">Generate insightful reports in one click.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 lg:gap-4">
                <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm flex items-center justify-center flex-shrink-0 text-purple-600 dark:text-purple-400 shadow-md border border-purple-100 dark:border-slate-700">
                  <Users className="w-5 h-5 lg:w-6 lg:h-6" />
                </div>
                <div>
                  <h3 className="text-slate-900 dark:text-white font-bold text-base lg:text-lg drop-shadow-sm">Devotee Connect</h3>
                  <p className="text-slate-700 dark:text-slate-300 text-xs lg:text-sm font-medium">Stay connected with your community.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Form Section */}
        <div className="flex-1 flex flex-col relative py-8 lg:py-0 lg:overflow-y-auto">
          
          {/* Top Right Actions (Mock) */}
          <div className="absolute top-4 right-4 z-10 hidden sm:block">
            <button className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg text-xs font-medium shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-slate-700 dark:text-slate-300">
              <span className="text-orange-500">☀️</span> Light Mode <span className="text-slate-400 text-[10px]">▼</span>
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center p-4 lg:p-8 min-h-min">
            <div className="w-full max-w-sm xl:max-w-md bg-white dark:bg-slate-800 rounded-[2rem] shadow-xl shadow-slate-200/50 dark:shadow-none p-6 sm:p-8 border border-slate-100 dark:border-slate-700">
              
              {/* App Logo */}
              <div className="flex justify-center mb-6">
                <Logo size="lg" showSubtitle={false} />
              </div>

              <div className="text-center mb-6">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center justify-center gap-2">
                  <span className="text-orange-500">→</span> Welcome Back! <span className="text-orange-500">←</span>
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Sign in to access your dashboard
                </p>
              </div>

              <form className="space-y-4" onSubmit={handleSubmit}>
                {error && (
                  <div className="bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 px-3 py-2 rounded-lg text-xs font-medium text-center">
                    {error}
                  </div>
                )}
                
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-900 dark:text-slate-200">Username</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <UserIcon className="h-4 w-4" />
                    </div>
                    <input
                      required
                      type="text"
                      className="block w-full pl-9 pr-3 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all text-sm text-slate-900 dark:text-white placeholder-slate-400"
                      placeholder="Enter your username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-900 dark:text-slate-200">Password</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      required
                      type={showPassword ? "text" : "password"}
                      className="block w-full pl-9 pr-10 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all text-sm text-slate-900 dark:text-white placeholder-slate-400"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center">
                    <input
                      id="remember-me"
                      name="remember-me"
                      type="checkbox"
                      className="h-3.5 w-3.5 text-orange-600 focus:ring-orange-500 border-slate-300 rounded cursor-pointer"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <label htmlFor="remember-me" className="ml-2 block text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                      Remember me
                    </label>
                  </div>

                  <div className="text-xs">
                    <a href="#" className="font-semibold text-blue-600 hover:text-blue-500 dark:text-blue-400">
                      Forgot password?
                    </a>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-md shadow-orange-500/20 text-sm font-bold text-white bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0"
                  >
                    {loading ? <span className="animate-pulse">Signing In...</span> : <>Sign In <LogIn className="w-4 h-4 ml-2" /></>}
                  </button>
                </div>
              </form>

              <div className="mt-5">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-200 dark:border-slate-700"></div>
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="px-2 bg-white dark:bg-slate-800 text-slate-500 uppercase tracking-widest font-semibold">OR</span>
                  </div>
                </div>

                <div className="mt-5">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleGoogleLogin}
                    className="w-full flex justify-center items-center py-2.5 px-4 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm disabled:opacity-50"
                  >
                    {loading ? <span className="animate-pulse">Signing In...</span> : (
                      <>
                        <svg className="w-4 h-4 mr-3" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                        </svg>
                        Sign in with Google
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-6 text-center text-xs">
                <span className="text-slate-600 dark:text-slate-400">Don't have an account? </span>
                <Link to="/signup" className="font-bold text-blue-600 hover:text-blue-500 dark:text-blue-400">
                  Sign up here
                </Link>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Footer / Features Banner */}
      <div className="bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 py-3 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col items-center">
          
          {/* Features row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-3 w-full">
            
            <div className="flex items-center gap-2 justify-center md:justify-start">
              <div className="w-8 h-8 rounded-full bg-green-50 dark:bg-green-500/10 flex items-center justify-center flex-shrink-0 border border-green-100 dark:border-green-500/20">
                <ShieldCheck className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-[11px] leading-tight">Secure & Reliable</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Your data is 100% safe</p>
              </div>
            </div>

            <div className="flex items-center gap-2 justify-center md:justify-start">
              <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center flex-shrink-0 border border-blue-100 dark:border-blue-500/20">
                <Cloud className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-[11px] leading-tight">Always Accessible</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Access anytime, anywhere</p>
              </div>
            </div>

            <div className="flex items-center gap-2 justify-center md:justify-start">
              <div className="w-8 h-8 rounded-full bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center flex-shrink-0 border border-purple-100 dark:border-purple-500/20">
                <Zap className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-[11px] leading-tight">Real-time Updates</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">Stay updated instantly</p>
              </div>
            </div>

            <div className="flex items-center gap-2 justify-center md:justify-start">
              <div className="w-8 h-8 rounded-full bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center flex-shrink-0 border border-rose-100 dark:border-rose-500/20">
                <Heart className="w-4 h-4 text-rose-600" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-[11px] leading-tight">Built for Devotees</h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-tight">By devotees, for devotees</p>
              </div>
            </div>

          </div>

          <div className="border-t border-slate-100 dark:border-slate-700 w-full pt-2 text-center">
            <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
              © 2026 Bappa Fund Manager | Powered by <a href="https://www.linkedin.com/in/singhdileep/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-500 transition-colors">Dileep Singh</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
