import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'

export default function Navbar({ soundEnabled, setSoundEnabled }) {
  const [profileOpen, setProfileOpen] = useState(false)
  const dropdownRef = useRef(null)

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-6 md:px-10 py-5">
      {/* Blur backdrop */}
      <div className="absolute inset-0 -z-10 backdrop-blur-sm"
        style={{ background: 'rgba(255,245,225,0.7)' }} />

      {/* Brand */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <Link href="/">
          <span className="font-display text-[18px] text-brown tracking-[0.2em] font-semibold cursor-pointer hover:opacity-60 transition-opacity select-none">
            CRUMBLE BABE
          </span>
        </Link>
      </motion.div>

      {/* Right Controls */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center gap-3"
      >
        {/* Sound Toggle */}
        <button
          onClick={() => setSoundEnabled && setSoundEnabled(!soundEnabled)}
          className="w-9 h-9 flex items-center justify-center text-brown/60 hover:text-brown transition-colors"
          title={soundEnabled ? 'Mute' : 'Unmute'}
          aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
        >
          <AnimatePresence mode="wait">
            {soundEnabled ? (
              <motion.svg
                key="on"
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.7, opacity: 0 }}
                transition={{ duration: 0.15 }}
                width="18" height="18" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
              >
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </motion.svg>
            ) : (
              <motion.svg
                key="off"
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.7, opacity: 0 }}
                transition={{ duration: 0.15 }}
                width="18" height="18" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
              >
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </motion.svg>
            )}
          </AnimatePresence>
        </button>

        {/* Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setProfileOpen((v) => !v)}
            aria-label="Profile menu"
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-200 ${
              profileOpen
                ? 'border-brown bg-brown text-cream'
                : 'border-brown/25 bg-cream/70 text-brown hover:border-brown/60'
            }`}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.96 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="absolute right-0 top-12 w-48 bg-cream/95 backdrop-blur-md border border-brown/12 rounded-2xl shadow-2xl overflow-hidden"
                style={{ boxShadow: '0 20px 60px rgba(139,94,60,0.15)' }}
              >
                {[
                  { label: 'Sign In',  icon: '→' },
                  { label: 'Log In',   icon: '↩' },
                  { label: 'Sign Up',  icon: '+' },
                  { label: 'Profile',  icon: '◎' },
                ].map(({ label, icon }, i) => (
                  <motion.button
                    key={label}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="w-full text-left px-5 py-3.5 text-[13px] text-brown hover:bg-brown/6 transition-colors flex items-center justify-between font-body tracking-wide border-b border-brown/8 last:border-0"
                    onClick={() => setProfileOpen(false)}
                  >
                    <span>{label}</span>
                    <span className="opacity-40 text-xs">{icon}</span>
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </nav>
  )
}
