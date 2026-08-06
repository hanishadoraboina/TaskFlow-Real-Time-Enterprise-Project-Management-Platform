import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { 
  FaLock, 
  FaUser, 
  FaEnvelope, 
  FaChevronRight, 
  FaCheck,
  FaTimes,
  FaAt
} from 'react-icons/fa';

// ─── SVG INTERACTIVE PANDA MASCOT ──────────────────────────────────────────
const PandaMascot = ({ isPasswordFocused, eyeOffset }) => {
  return (
    <div className="relative w-44 h-40 flex items-center justify-center select-none mx-auto -mb-6 z-20">
      <svg width="180" height="160" viewBox="0 0 200 180" fill="none">
        {/* Ears */}
        <circle cx="50" cy="50" r="20" fill="#1E293B" />
        <circle cx="150" cy="50" r="20" fill="#1E293B" />
        
        {/* Face/Head */}
        <rect x="40" y="45" width="120" height="95" rx="45" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="4" />
        
        {/* Eye Patches */}
        <g>
          <ellipse cx="75" cy="90" rx="16" ry="20" fill="#1E293B" transform="rotate(-15, 75, 90)" />
          <ellipse cx="125" cy="90" rx="16" ry="20" fill="#1E293B" transform="rotate(15, 125, 90)" />
        </g>

        {/* Eyes/Pupils (Eye offset tracking cursor) */}
        <g>
          {/* Left Eye Ball */}
          <circle cx="75" cy="90" r="7" fill="#FFFFFF" />
          <motion.circle 
            cx="75" 
            cy="90" 
            r="3.5" 
            fill="#000000"
            animate={{ x: isPasswordFocused ? 0 : eyeOffset.x, y: isPasswordFocused ? 0 : eyeOffset.y }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
          />
          <circle cx="76.5" cy="88.5" r="1.5" fill="#FFFFFF" />

          {/* Right Eye Ball */}
          <circle cx="125" cy="90" r="7" fill="#FFFFFF" />
          <motion.circle 
            cx="125" 
            cy="90" 
            r="3.5" 
            fill="#000000"
            animate={{ x: isPasswordFocused ? 0 : eyeOffset.x, y: isPasswordFocused ? 0 : eyeOffset.y }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
          />
          <circle cx="126.5" cy="88.5" r="1.5" fill="#FFFFFF" />
        </g>
        
        {/* Cheek Blush */}
        <circle cx="55" cy="112" r="7" fill="#FDA4AF" fillOpacity="0.6" />
        <circle cx="145" cy="112" r="7" fill="#FDA4AF" fillOpacity="0.6" />

        {/* Nose & Mouth */}
        <polygon points="96,104 104,104 100,108" fill="#1E293B" />
        <path d="M96 112 Q100 116 104 112" stroke="#1E293B" strokeWidth="2" strokeLinecap="round" />

        {/* Interactive Paws that cover eyes when password is focused */}
        {/* Left Paw */}
        <motion.ellipse 
          cx="60" 
          cy="155" 
          rx="15" 
          ry="24" 
          fill="#1E293B"
          animate={isPasswordFocused ? { y: -58, x: 18, rotate: 55 } : { y: 0, x: 0, rotate: 0 }}
          style={{ transformOrigin: "60px 155px" }}
          transition={{ type: "spring", stiffness: 100, damping: 13 }}
        />

        {/* Right Paw */}
        <motion.ellipse 
          cx="140" 
          cy="155" 
          rx="15" 
          ry="24" 
          fill="#1E293B"
          animate={isPasswordFocused ? { y: -58, x: -18, rotate: -55 } : { y: 0, x: 0, rotate: 0 }}
          style={{ transformOrigin: "140px 155px" }}
          transition={{ type: "spring", stiffness: 100, damping: 13 }}
        />
      </svg>
    </div>
  );
};

// ─── DETAILED GRID BACKGROUND WITH AMBIENT PARTICLES ──────────────────────
const PremiumBackground = () => (
  <>
    {/* Grid Layer */}
    <div className="absolute inset-0 -z-30 h-full w-full bg-[#F8FAFC] bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-[0.45]" />
    
    {/* Animated blurred circles */}
    <motion.div 
      animate={{ x: [0, 40, 0], y: [0, -30, 0] }}
      transition={{ repeat: Infinity, duration: 15, ease: "easeInOut" }}
      className="absolute top-[10%] left-[20%] w-[350px] h-[350px] bg-blue-400/8 rounded-full blur-3xl -z-20 pointer-events-none" 
    />
    <motion.div 
      animate={{ x: [0, -40, 0], y: [0, 30, 0] }}
      transition={{ repeat: Infinity, duration: 18, ease: "easeInOut" }}
      className="absolute bottom-[10%] right-[20%] w-[400px] h-[400px] bg-indigo-400/8 rounded-full blur-3xl -z-20 pointer-events-none" 
    />

    {/* Floating tiny particles */}
    <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1.5 h-1.5 bg-[#3B82F6]/20 rounded-full"
          style={{
            top: `${15 + i * 15}%`,
            left: `${20 + (i % 2) * 50}%`
          }}
          animate={{
            y: [0, -40, 0],
            opacity: [0.3, 0.8, 0.3],
            scale: [1, 1.3, 1]
          }}
          transition={{
            repeat: Infinity,
            duration: 8 + i * 2,
            ease: "easeInOut",
            delay: i * 0.5
          }}
        />
      ))}
    </div>
  </>
);

const RegisterPage = () => {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Field values
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // States
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [successCheck, setSuccessCheck] = useState(false); // trigger success redirect layout
  const [shake, setShake] = useState(false);

  // Field validation errors
  const [fieldErrors, setFieldErrors] = useState({});

  // Mouse Tracking state for Mascot Eye Movements
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);

  // Redirect if authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  // Mouse Move Event Listener for Mascot Eye Tracking
  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    
    // Calculate cursor distance from mascot region (around center of screen)
    const mascotCenterX = rect.left + rect.width * 0.5;
    const mascotCenterY = rect.top + rect.height * 0.3;

    const deltaX = e.clientX - mascotCenterX;
    const deltaY = e.clientY - mascotCenterY;

    // Angle of vector
    const angle = Math.atan2(deltaY, deltaX);
    
    // Restrict offset to a max of 4px
    const maxOffset = 4;
    const distance = Math.min(Math.sqrt(deltaX * deltaX + deltaY * deltaY) / 100, maxOffset);

    setEyeOffset({
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance
    });
  };

  const handleValidation = () => {
    const errs = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!fullName.trim()) errs.fullName = 'Full Name is required.';
    if (!username.trim()) errs.username = 'Username is required.';

    if (!email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!emailRegex.test(email)) {
      errs.email = 'Please provide a valid email address.';
    }

    if (!password) {
      errs.password = 'Password is required.';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }

    if (password !== confirmPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSuccessCheck(false);

    if (!handleValidation()) {
      triggerShake();
      return;
    }

    setLoading(true);

    try {
      const result = await register(fullName.trim(), email.trim(), password);
      if (result.success) {
        setSuccessCheck(true);
        setSuccess('Account created successfully! Auto-logging in...');
        setTimeout(() => {
          navigate('/dashboard');
        }, 1200);
      } else {
        setError(result.message || 'An account with this email address already exists.');
        triggerShake();
      }
    } catch (err) {
      console.error(err);
      setError('Connection timeout or server error. Please try again.');
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  return (
    <div 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="min-h-screen w-full flex flex-col items-center justify-center bg-[#F8FAFC] relative overflow-hidden select-none px-4 py-8"
    >
      <PremiumBackground />

      {/* Brand Header */}
      <div className="flex items-center space-x-3.5 mb-2 z-10">
        <div className="bg-[#2563EB] text-white p-2.5 rounded-xl shadow-md shadow-blue-500/15">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" className="w-5 h-5">
            <rect x="2" y="2" width="20" height="20" rx="4" fill="#ffffff" />
            <rect x="5" y="5" width="3" height="7" rx="1" fill="#2563EB" />
            <rect x="5" y="14" width="3" height="5" rx="1" fill="#2563EB" fillOpacity="0.6" />
            <rect x="10" y="5" width="3" height="11" rx="1" fill="#2563EB" />
            <rect x="15" y="5" width="3" height="5" rx="1" fill="#2563EB" />
            <rect x="15" y="12" width="3" height="7" rx="1" fill="#2563EB" fillOpacity="0.6" />
          </svg>
        </div>
        <div>
          <span className="text-lg font-extrabold text-slate-900 tracking-tight leading-none">TaskFlow</span>
          <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-widest leading-none mt-0.5">Workspace Suite</p>
        </div>
      </div>

      {/* Mascot Element sitting on top of the form */}
      <PandaMascot isPasswordFocused={isPasswordFocused} eyeOffset={eyeOffset} />

      {/* Glassmorphism Card Wrapper */}
      <motion.div 
        animate={shake ? { x: [-6, 6, -6, 6, 0] } : {}}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-white border border-[#E2E8F0] shadow-2xl rounded-[24px] p-6 sm:p-8 backdrop-blur-md relative overflow-hidden z-10"
      >
        {/* Success Overlay Redirect checkmark */}
        <AnimatePresence>
          {successCheck && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-white/95 z-50 flex flex-col items-center justify-center text-center p-6 rounded-[24px]"
            >
              <motion.div
                initial={{ scale: 0.3, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 100, damping: 10 }}
                className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-500 flex items-center justify-center mb-4 shadow"
              >
                <FaCheck className="w-8 h-8" />
              </motion.div>
              <h3 className="text-lg font-bold text-slate-900 leading-snug">Registration Successful!</h3>
              <p className="text-xs text-slate-500 mt-1 font-semibold leading-relaxed">
                Setting up your default workspaces and dashboard...
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header title inside card */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
            Create an Account
          </h2>
          <p className="text-xs text-slate-500 mt-1 font-medium leading-relaxed">
            Fill details to spin up free workspaces
          </p>
        </div>

        {/* Form feedback alerts */}
        {error && (
          <div className="mb-4 text-2xs text-red-700 bg-red-50 p-2.5 rounded-lg border border-red-200 flex items-start space-x-1.5">
            <FaTimes className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && !successCheck && (
          <div className="mb-4 text-2xs text-emerald-700 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200 flex items-start space-x-1.5">
            <FaCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-4" noValidate>
          
          {/* Full Name */}
          <div>
            <label className="block text-2xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Full Name</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <FaUser className="w-3.5 h-3.5" />
              </span>
              <input
                type="text"
                placeholder="Hanisha"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (fieldErrors.fullName) setFieldErrors(prev => ({ ...prev, fullName: '' }));
                }}
                className={`w-full text-xs text-slate-800 placeholder-slate-400 bg-white border ${
                  fieldErrors.fullName ? 'border-red-400 focus:ring-red-100' : 'border-[#E2E8F0] focus:ring-blue-100 focus:border-blue-500'
                } rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:ring-4 transition-all`}
              />
            </div>
            {fieldErrors.fullName && <p className="text-[10px] text-red-500 font-semibold mt-1">⚠️ {fieldErrors.fullName}</p>}
          </div>

          {/* Username */}
          <div>
            <label className="block text-2xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Username</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <FaAt className="w-3.5 h-3.5" />
              </span>
              <input
                type="text"
                placeholder="hanisha"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (fieldErrors.username) setFieldErrors(prev => ({ ...prev, username: '' }));
                }}
                className={`w-full text-xs text-slate-800 placeholder-slate-400 bg-white border ${
                  fieldErrors.username ? 'border-red-400 focus:ring-red-100' : 'border-[#E2E8F0] focus:ring-blue-100 focus:border-blue-500'
                } rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:ring-4 transition-all`}
              />
            </div>
            {fieldErrors.username && <p className="text-[10px] text-red-500 font-semibold mt-1">⚠️ {fieldErrors.username}</p>}
          </div>

          {/* Email Field */}
          <div>
            <label className="block text-2xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <FaEnvelope className="w-3.5 h-3.5" />
              </span>
              <input
                type="email"
                placeholder="hanishadoraboina@gmail.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: '' }));
                }}
                className={`w-full text-xs text-slate-800 placeholder-slate-400 bg-white border ${
                  fieldErrors.email ? 'border-red-400 focus:ring-red-100' : 'border-[#E2E8F0] focus:ring-blue-100 focus:border-blue-500'
                } rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:ring-4 transition-all`}
              />
            </div>
            {fieldErrors.email && <p className="text-[10px] text-red-500 font-semibold mt-1">⚠️ {fieldErrors.email}</p>}
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-2xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <FaLock className="w-3.5 h-3.5" />
              </span>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onFocus={() => setIsPasswordFocused(true)}
                onBlur={() => setIsPasswordFocused(false)}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: '' }));
                }}
                className={`w-full text-xs text-slate-800 placeholder-slate-400 bg-white border ${
                  fieldErrors.password ? 'border-red-400 focus:ring-red-100' : 'border-[#E2E8F0] focus:ring-blue-100 focus:border-blue-500'
                } rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:ring-4 transition-all`}
              />
            </div>
            {fieldErrors.password && <p className="text-[10px] text-red-500 font-semibold mt-1">⚠️ {fieldErrors.password}</p>}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-2xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Confirm Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <FaLock className="w-3.5 h-3.5" />
              </span>
              <input
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onFocus={() => setIsPasswordFocused(true)}
                onBlur={() => setIsPasswordFocused(false)}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (fieldErrors.confirmPassword) setFieldErrors(prev => ({ ...prev, confirmPassword: '' }));
                }}
                className={`w-full text-xs text-slate-800 placeholder-slate-400 bg-white border ${
                  fieldErrors.confirmPassword ? 'border-red-400 focus:ring-red-100' : 'border-[#E2E8F0] focus:ring-blue-100 focus:border-blue-500'
                } rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:ring-4 transition-all`}
              />
            </div>
            {fieldErrors.confirmPassword && <p className="text-[10px] text-red-500 font-semibold mt-1">⚠️ {fieldErrors.confirmPassword}</p>}
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#3B82F6] hover:from-[#1d4ed8] hover:to-[#2563eb] text-white text-xs font-bold shadow-md hover:shadow-lg shadow-blue-500/10 hover:shadow-blue-500/25 active:scale-[0.98] transition-all duration-200 border-none cursor-pointer"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Create Account</span>
                  <FaChevronRight className="w-3 h-3 mt-0.5" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Footer Link pointing back to Login */}
        <div className="text-center mt-6 text-[11px] font-semibold text-slate-500">
          Already have an account?{' '}
          <Link 
            to="/login" 
            className="font-extrabold text-[#2563EB] hover:text-primary-850 hover:underline cursor-pointer"
          >
            Sign In
          </Link>
        </div>

      </motion.div>
    </div>
  );
};

export default RegisterPage;
