import React, { useState } from 'react';
import { 
  Mail, 
  Lock, 
  User, 
  Sparkles, 
  ArrowRight, 
  Database, 
  AlertCircle,
  TrendingUp,
  Fingerprint
} from 'lucide-react';
import { dataEngine } from '../firebase';
import { SoftCard } from './SoftCard';
import { axiosInstance } from '../api/axiosConfig';

interface AuthScreenProps {
  onSuccess: () => void;
  onOpenConfig: () => void;
  isFirebaseConnected: boolean;
  showToast?: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ 
  onSuccess, 
  onOpenConfig,
  isFirebaseConnected,
  showToast
}) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [verificationPending, setVerificationPending] = useState(false);
  const [resendStatus, setResendStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleResendEmail = async () => {
    setResendStatus('loading');
    try {
      await dataEngine.resendVerificationEmail();
      setResendStatus('success');
      if (showToast) showToast('A fresh verification link has been sent to your inbox.', 'success');
    } catch (sendErr: any) {
      console.error(sendErr);
      setResendStatus('error');
      if (showToast) showToast(sendErr.message || 'Resend failed. Please try signing in again.', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all standard identity fields.');
      return;
    }
    setLoading(true);
    setError(null);
    setVerificationPending(false);
    setResendStatus('idle');

    try {
      if (isLogin) {
        await dataEngine.signIn(email, password);
        if (showToast) showToast('Logged in successfully! Welcome back to Finaura.', 'success');
      } else {
        await dataEngine.signUp(email, password, displayName);
        if (showToast) showToast('Account created successfully! Welcome to Finaura.', 'success');
      }
      onSuccess();
    } catch (err: any) {
      console.error(err);
      let clientMsg = err.message || 'Authentication failed. Please verify.';
      const lowercaseMsg = clientMsg.toLowerCase();
      
      const isVerificationSent = err.code === 'auth/signup-verification-sent' || lowercaseMsg.includes('signup-verification-sent');
      const isEmailNotVerified = err.code === 'auth/email-not-verified' || lowercaseMsg.includes('email-not-verified');

      const isEmailInUse = err.code === 'auth/email-already-in-use' || 
                           lowercaseMsg.includes('email-already-in-use') || 
                           lowercaseMsg.includes('already in use') || 
                           lowercaseMsg.includes('already-in-use') ||
                           lowercaseMsg.includes('already exists');
                           
      const isUserNotFound = err.code === 'auth/user-not-found' || 
                             lowercaseMsg.includes('user-not-found') || 
                             lowercaseMsg.includes('no user is registered') ||
                             lowercaseMsg.includes('no user record');

      const isWrongPassword = err.code === 'auth/wrong-password' ||
                              lowercaseMsg.includes('wrong-password') ||
                              lowercaseMsg.includes('incorrect password');

      const isInvalidCreds = err.code === 'auth/invalid-credential' ||
                             lowercaseMsg.includes('invalid-credential') ||
                             lowercaseMsg.includes('incorrect credentials') ||
                             lowercaseMsg.includes('mismatch') ||
                             lowercaseMsg.includes('invalid spelling');

      if (isVerificationSent) {
        clientMsg = "Verification email sent. Please verify your email before continuing.";
        setVerificationPending(true);
      } else if (isEmailNotVerified) {
        clientMsg = "Please verify your email before signing in. Check your inbox.";
        setVerificationPending(true);
      } else if (isEmailInUse) {
        clientMsg = "This email is already registered! We have switched you to 'Sign In' so you can enter your password and log in successfully.";
        setIsLogin(true); // Auto-switch view tab to Login!
      } else if (isUserNotFound) {
        clientMsg = "No account found with this email. Please create an account first.";
        setIsLogin(false); // Auto-switch view tab to Signup!
      } else if (isWrongPassword) {
        clientMsg = "Incorrect password. Please check your password and try again.";
      } else if (isInvalidCreds) {
        if (isLogin) {
          // Check if email actually exists in system to distinguish between wrong password vs missing account
          let emailExists = false;
          try {
            const checkRes = await axiosInstance.get(`/users?email=${encodeURIComponent(email.trim())}`);
            if (checkRes.data && checkRes.data.success && checkRes.data.data && checkRes.data.data.length > 0) {
              emailExists = true;
            }
          } catch (checkErr) {
            console.error("Check email existence error:", checkErr);
          }

          if (emailExists) {
            clientMsg = "Incorrect password. Please check your password and try again.";
          } else {
            clientMsg = "No account found with this email. Please create an account first.";
          }
        } else {
          clientMsg = "This email might already be registered. Please click 'Sign In' above to log in, or double-check your fields.";
        }
      } else if (err.code === 'auth/operation-not-allowed' || lowercaseMsg.includes('not-allowed')) {
        clientMsg = 'Email/Password authentication is disabled. Please turn it on in the Firebase Console or login via Google.';
      } else if (err.code === 'auth/invalid-email' || lowercaseMsg.includes('invalid-email')) {
        clientMsg = 'Please enter a valid email format representation (e.g. name@example.com).';
      } else if (err.code === 'auth/weak-password' || lowercaseMsg.includes('weak-password')) {
        clientMsg = 'For secure account tracking, the password must be at least 6 characters.';
      }

      setError(clientMsg);
      if (showToast) {
        showToast(clientMsg, isEmailInUse || isUserNotFound || isVerificationSent ? 'info' : 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await dataEngine.googleLogin();
      if (showToast) showToast('Successfully verified via Google login!', 'success');
      onSuccess();
    } catch (err: any) {
      console.error(err);
      let googleErrorMsg = err.message || '';
      const lowercaseGMsg = googleErrorMsg.toLowerCase();
      
      if (
        err.code === 'auth/popup-closed-by-user' || 
        err.code === 'auth/cancelled-popup-request' || 
        err.code === 'auth/popup-blocked' ||
        lowercaseGMsg.includes('popup') ||
        lowercaseGMsg.includes('closed-by-user') ||
        lowercaseGMsg.includes('cancelled')
      ) {
        googleErrorMsg = "Google Login popup disappeared or was blocked! Since Finaura is running inside a development sandbox iframe, browser security often automatically blocks cross-origin popups. For a seamless experience, please log in using the Email & Password fields instead, or click the 'Open in New Tab' link at the top-right of your screen to log in via Google there!";
      } else {
        googleErrorMsg = `Google Login issue: ${err.message || 'Please try again using Email and Password.'}`;
      }
      
      setError(googleErrorMsg);
      if (showToast) showToast('Google login was interrupted.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSandboxAccess = () => {
    // If using default local sandbox mode, simply refresh parent layout
    onSuccess();
  };

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col justify-center items-center p-4">
      {/* Visual Header Grid Accent */}
      <div className="absolute top-0 left-0 w-full h-80 bg-gradient-to-b from-brand-sage-light/35 via-brand-yellow-light/10 to-transparent -z-10 rounded-b-[4rem]" />

      <div className="w-full max-w-lg">
        {/* Brand Banner */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-4 bg-brand-sage-light rounded-[24px] mb-4 border border-brand-sage-border shadow-sm">
            <TrendingUp id="logo-icon animate-pulse" className="h-10 w-10 text-brand-primary animate-pulse" />
          </div>
          <h1 id="app-title" className="text-4xl font-sans font-bold tracking-tight text-brand-heading">
            Finaura
          </h1>
          <p className="text-brand-text mt-2 text-sm font-sans max-w-xs mx-auto">
            Track your income, expenses, and savings goals in one easy-to-use application.
          </p>
        </div>

        {/* Auth Forms */}
        <SoftCard id="auth-card" variant="elevated" className="border-brand-border/85 shadow-sm">
          <div className="flex justify-between items-center mb-8 border-b border-brand-border/80 pb-4">
            <button 
              onClick={() => { setIsLogin(true); setError(null); setVerificationPending(false); setResendStatus('idle'); }}
              className={`pb-2 text-base font-sans font-semibold transition-all duration-200 relative ${
                isLogin ? 'text-brand-heading scale-105' : 'text-brand-subtext hover:text-brand-text'
              }`}
            >
              Sign In
              {isLogin && <span className="absolute bottom-0 left-0 w-full h-1 bg-brand-primary rounded-full" />}
            </button>
            <button 
              onClick={() => { setIsLogin(false); setError(null); setVerificationPending(false); setResendStatus('idle'); }}
              className={`pb-2 text-base font-sans font-semibold transition-all duration-200 relative ${
                !isLogin ? 'text-brand-heading scale-105' : 'text-brand-subtext hover:text-brand-text'
              }`}
            >
              Create Account
              {!isLogin && <span className="absolute bottom-0 left-0 w-full h-1 bg-brand-primary rounded-full" />}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div id="auth-error-msg" className="p-4 bg-brand-rose-light/50 text-brand-clay rounded-2xl text-xs flex items-start gap-2 border border-brand-rose-light/70">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span>{error}</span>
                  {verificationPending && (
                    <div className="mt-3 flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={handleResendEmail}
                        disabled={resendStatus === 'loading'}
                        className="w-full bg-[#3d4b41] hover:bg-[#323d35] text-white py-2 px-3 rounded-xl text-[11px] font-sans font-bold transition flex items-center justify-center gap-1 shadow-sm cursor-pointer disabled:opacity-50"
                      >
                        {resendStatus === 'loading' ? 'Sending Link...' : 'Resend Verification Email'}
                      </button>
                      {resendStatus === 'success' && (
                        <p className="text-[10px] text-emerald-700 font-bold mt-1 text-center">
                          ✓ Verification email resent! Keep monitoring your spam folder.
                        </p>
                      )}
                      {resendStatus === 'error' && (
                        <p className="text-[10px] text-rose-700 font-bold mt-1 text-center">
                          ❌ Failed to resend. Please check back.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {!isLogin && (
              <div className="space-y-2">
                <label className="text-xs font-sans font-semibold text-brand-text ml-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-3.5 h-4 w-4 text-brand-subtext" />
                  <input
                    id="displayName"
                    type="text"
                    required
                    placeholder="Enter profile display name"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-brand-sage-light/20 border border-brand-border rounded-[20px] text-sm font-sans text-brand-text placeholder:text-brand-subtext focus:outline-none focus:border-brand-primary focus:bg-white transition-all duration-300 shadow-sm"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-sans font-semibold text-brand-text ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 h-4 w-4 text-brand-subtext" />
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-brand-sage-light/20 border border-brand-border rounded-[20px] text-sm font-sans text-brand-text placeholder:text-brand-subtext focus:outline-none focus:border-brand-primary focus:bg-white transition-all duration-300 shadow-sm"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-sans font-semibold text-brand-text ml-1 block">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 h-4 w-4 text-brand-subtext" />
                <input
                  id="password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-brand-sage-light/20 border border-brand-border rounded-[20px] text-sm font-sans text-brand-text placeholder:text-brand-subtext focus:outline-none focus:border-brand-primary focus:bg-white transition-all duration-300 shadow-sm"
                />
              </div>
            </div>

            <button
              id="submit-auth-btn"
              type="submit"
              disabled={loading}
              className="w-full bg-brand-primary hover:bg-brand-primary-hover text-white font-sans font-semibold py-3.5 px-4 rounded-[20px] shadow-sm hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
            >
              {loading ? (
                <span className="inline-block h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>{isLogin ? 'Log In' : 'Create Account'}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Social Connects */}
          <div className="mt-8 pt-6 border-t border-brand-border flex flex-col gap-3">
            <button
              id="google-auth-btn"
              onClick={handleGoogleLogin}
              type="button"
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 bg-white border border-brand-border hover:bg-brand-sage-light/20 text-brand-text font-sans font-medium py-3 px-4 rounded-[20px] transition-all duration-300"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.47 14.99 1 12 1 7.35 1 3.37 3.67 1.39 7.56l3.85 2.99c.9-2.7 3.4-4.51 6.76-4.51z"
                />
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.81-.07-1.59-.2-2.36H12v4.47h6.43c-.28 1.47-1.11 2.71-2.36 3.55l3.66 2.84c2.14-1.97 3.39-4.87 3.39-8.5z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.24 14.85c-.24-.72-.38-1.49-.38-2.3c0-.81.14-1.58.38-2.3L1.39 7.56C.5 9.35 0 11.35 0 13.5s.5 4.15 1.39 5.94l3.85-2.59z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.66-2.84c-1.1.74-2.5 1.18-4.3 1.18-3.36 0-5.86-1.81-6.76-4.51L1.39 16.5A11.997 11.997 0 0012 23z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
          </div>
        </SoftCard>

        {/* Tip section */}
        <div id="auth-tips" className="mt-8 text-center px-4">
          <p className="text-xs text-brand-subtext font-sans leading-relaxed">
            Please login or sign up to securely save your financial transactions and goals.
          </p>
        </div>
      </div>
    </div>
  );
};
