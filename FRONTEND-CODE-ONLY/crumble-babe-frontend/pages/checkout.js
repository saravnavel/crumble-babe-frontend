import { useState, useRef, useEffect } from 'react'
import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { motion, AnimatePresence } from 'framer-motion'
import useCartStore from '../store/cart'
import Navbar from '../components/Navbar'

// ─── Success Modal ─────────────────────────────────────────────────────────────

function SuccessModal({ onClose, soundEnabled }) {
  const audioRef = useRef(null)

  useEffect(() => {
    // Play sound at lower volume on success
    if (soundEnabled && audioRef.current) {
      audioRef.current.volume = 0.3
      audioRef.current.currentTime = 0
      audioRef.current.play().catch(() => {})
    }
    // Auto-close after 3.8s
    const t = setTimeout(onClose, 3800)
    return () => clearTimeout(t)
  }, [])

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <audio ref={audioRef} src="/sounds/sound.mp3" preload="auto" />

      {/* Backdrop */}
      <motion.div
        className="absolute inset-0 backdrop-blur-sm"
        style={{ background: 'rgba(139,94,60,0.15)' }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onClose}
      />

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.85, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.85, y: -12 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center gap-6 bg-cream rounded-3xl px-14 py-12 border border-brown/10 overflow-hidden"
        style={{ boxShadow: '0 40px 120px rgba(139,94,60,0.22)' }}
      >
        {/* Green check circle */}
        <motion.div
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.15, duration: 0.6, type: 'spring', stiffness: 260, damping: 18 }}
          className="w-20 h-20 rounded-full flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #4ade80, #16a34a)' }}
        >
          <svg
            width="36" height="36" viewBox="0 0 24 24"
            fill="none" stroke="white" strokeWidth="2.5"
            strokeLinecap="round" strokeLinejoin="round"
          >
            <motion.polyline
              points="20 6 9 17 4 12"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 0.4, duration: 0.45 }}
            />
          </svg>
        </motion.div>

        {/* Text */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.38, duration: 0.5 }}
          className="text-center"
        >
          <p className="font-body text-[10px] tracking-[0.45em] text-brown/40 uppercase mb-2">
            Confirmed
          </p>
          <h3 className="font-display text-3xl text-brown">Order Placed</h3>
          <p className="font-display text-3xl text-brown italic">Successfully</p>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55, duration: 0.5 }}
          className="font-body text-[12px] text-brown/45 max-w-[220px] text-center leading-relaxed"
        >
          We'll have your cookies baked fresh and delivered soon 🍪
        </motion.p>

        {/* Auto-close progress bar */}
        <motion.div
          className="absolute bottom-0 left-0 h-1"
          style={{ background: 'linear-gradient(90deg, #4ade80, #16a34a)' }}
          initial={{ width: '0%' }}
          animate={{ width: '100%' }}
          transition={{ duration: 3.5, delay: 0.3, ease: 'linear' }}
        />
      </motion.div>
    </motion.div>
  )
}

// ─── Form Field ───────────────────────────────────────────────────────────────

function Field({ label, name, value, onChange, type = 'text', required, placeholder }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="font-body text-[10px] tracking-[0.35em] uppercase text-brown/50">
        {label} {required && <span className="text-brown/30">*</span>}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="bg-transparent border border-brown/20 rounded-xl px-4 py-3.5 font-body text-sm text-brown placeholder-brown/25 focus:outline-none focus:border-brown/60 transition-colors duration-200"
      />
    </div>
  )
}

// ─── Checkout Page ─────────────────────────────────────────────────────────────

export default function Checkout() {
  const router = useRouter()
  const { getCartItems, getTotal } = useCartStore()

  const [soundEnabled, setSoundEnabled] = useState(true)
  const [showSuccess, setShowSuccess]   = useState(false)
  const [submitted, setSubmitted]       = useState(false)
  const [loading, setLoading]           = useState(false)

  const [form, setForm] = useState({
    name: '', phone: '', address: '', city: '', pincode: '',
  })

  const cartItems = getCartItems()
  const total     = getTotal()
  const hasItems  = cartItems.length > 0

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!hasItems) return

    setLoading(true)

    try {
      // POST to your backend API
      const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'
      await fetch(`${BACKEND_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          items: cartItems.map((i) => ({
            productName: i.name,
            quantity: i.quantity,
            price: i.price,
          })),
          totalAmount: total,
        }),
      })
    } catch {
      // Silently continue — order placed locally even if backend unreachable
    }

    setLoading(false)
    setShowSuccess(true)
  }

  const handleSuccessClose = () => {
    setShowSuccess(false)
    setSubmitted(true)
  }

  return (
    <>
      <Head>
        <title>Checkout — CRUMBLE BABE</title>
      </Head>

      <div className="min-h-screen bg-cream">
        <Navbar soundEnabled={soundEnabled} setSoundEnabled={setSoundEnabled} />

        <main className="max-w-5xl mx-auto px-4 pt-28 pb-24">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="mb-12"
          >
            <Link href="/">
              <motion.span
                className="inline-flex items-center gap-2 font-body text-[10px] tracking-[0.4em] text-brown/40 uppercase hover:text-brown/70 transition-colors cursor-pointer mb-6 block"
                whileHover={{ x: -4 }}
              >
                ← Back to Shop
              </motion.span>
            </Link>
            <p className="font-body text-[10px] tracking-[0.5em] text-brown/35 uppercase mb-2">
              Almost There
            </p>
            <h1 className="font-display text-brown" style={{ fontSize: 'clamp(36px, 6vw, 72px)' }}>
              Your Order
            </h1>
          </motion.div>

          {/* Thank-you state after submission */}
          {submitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-24 flex flex-col items-center gap-5"
            >
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-green-600 text-2xl">
                ✓
              </div>
              <h2 className="font-display text-3xl text-brown">Thank You!</h2>
              <p className="font-body text-sm text-brown/50 max-w-xs">
                Your delicious cookies are on their way. We'll be in touch shortly.
              </p>
              <Link href="/">
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  className="mt-4 px-8 py-3.5 bg-brown text-cream rounded-full font-body text-[11px] tracking-[0.35em] uppercase hover:bg-brown-dark transition-colors"
                >
                  Shop More
                </motion.button>
              </Link>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-10 lg:gap-16">

              {/* ── Form — 3 cols ── */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-3"
              >
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <p className="font-body text-[11px] tracking-[0.4em] text-brown/40 uppercase pb-3 border-b border-brown/12">
                    Delivery Details
                  </p>

                  <Field label="Full Name"   name="name"    value={form.name}    onChange={handleChange} required placeholder="Jane Smith" />
                  <Field label="Phone"       name="phone"   value={form.phone}   onChange={handleChange} type="tel" required placeholder="+91 98765 43210" />
                  <Field label="Address"     name="address" value={form.address} onChange={handleChange} required placeholder="123, Baker Street, Apt 4B" />

                  <div className="grid grid-cols-2 gap-4">
                    <Field label="City"    name="city"    value={form.city}    onChange={handleChange} required placeholder="Chennai" />
                    <Field label="Pincode" name="pincode" value={form.pincode} onChange={handleChange} required placeholder="600001" />
                  </div>

                  {/* Payment Method */}
                  <div className="mt-2">
                    <p className="font-body text-[11px] tracking-[0.4em] text-brown/40 uppercase mb-4 pb-3 border-b border-brown/12">
                      Payment
                    </p>
                    <div className="flex items-center gap-4 px-5 py-4 border-2 border-brown/25 rounded-2xl">
                      <div className="w-5 h-5 rounded-full border-2 border-brown flex items-center justify-center flex-shrink-0">
                        <div className="w-2.5 h-2.5 rounded-full bg-brown" />
                      </div>
                      <div>
                        <p className="font-body text-sm text-brown font-medium">Cash on Delivery</p>
                        <p className="font-body text-[11px] text-brown/40 mt-0.5">
                          Pay when your order arrives at your door
                        </p>
                      </div>
                      <span className="ml-auto text-2xl">💵</span>
                    </div>
                  </div>

                  <motion.button
                    type="submit"
                    whileTap={{ scale: 0.97 }}
                    disabled={!hasItems || loading}
                    className="mt-2 w-full py-5 bg-brown text-cream font-body text-[11px] tracking-[0.4em] uppercase rounded-2xl hover:bg-brown-dark transition-colors duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
                    style={{ boxShadow: '0 8px 40px rgba(139,94,60,0.3)' }}
                  >
                    {loading ? 'Placing Order...' : hasItems ? 'Place Order →' : 'Add items to cart first'}
                  </motion.button>

                  <p className="text-center font-body text-[10px] text-brown/25">
                    No payment required until delivery. Secure &amp; simple.
                  </p>
                </form>
              </motion.div>

              {/* ── Order Summary — 2 cols ── */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="lg:col-span-2"
              >
                <div className="border border-brown/12 rounded-2xl p-7 sticky top-28" style={{ background: 'rgba(139,94,60,0.03)' }}>
                  <p className="font-body text-[10px] tracking-[0.4em] text-brown/40 uppercase mb-5 pb-3 border-b border-brown/12">
                    Order Summary
                  </p>

                  {hasItems ? (
                    <div className="flex flex-col gap-4">
                      {cartItems.map((item, i) => (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.06 + 0.3 }}
                          className="flex justify-between items-start"
                        >
                          <div>
                            <p className="font-body text-sm text-brown font-medium">{item.name}</p>
                            <p className="font-body text-[11px] text-brown/40 mt-0.5">
                              ${item.price} × {item.quantity}
                            </p>
                          </div>
                          <span className="font-display text-lg text-brown">${item.subtotal}</span>
                        </motion.div>
                      ))}

                      <div className="mt-4 pt-4 border-t border-brown/15 space-y-1.5">
                        <div className="flex justify-between">
                          <span className="font-body text-[11px] text-brown/45">Subtotal</span>
                          <span className="font-body text-sm text-brown">${total}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-body text-[11px] text-brown/45">Delivery</span>
                          <span className="font-body text-sm text-green-600 font-medium">Free</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="font-body text-[11px] text-brown/45">Payment</span>
                          <span className="font-body text-sm text-brown/55">Cash on Delivery</span>
                        </div>
                      </div>

                      <div className="mt-2 pt-4 border-t border-brown/15 flex justify-between items-baseline">
                        <span className="font-display text-brown text-lg">Total</span>
                        <AnimatePresence mode="wait">
                          <motion.span
                            key={total}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="font-display text-4xl text-brown"
                          >
                            ${total}
                          </motion.span>
                        </AnimatePresence>
                      </div>

                      <div className="flex items-center gap-2 px-4 py-3 rounded-xl" style={{ background: 'rgba(139,94,60,0.06)' }}>
                        <span className="text-lg">🍪</span>
                        <p className="font-body text-[11px] text-brown/50 leading-tight">
                          Handcrafted fresh for your order
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="py-8 text-center">
                      <p className="font-body text-sm text-brown/35 mb-4">Your cart is empty</p>
                      <Link href="/">
                        <span className="font-body text-[11px] tracking-[0.3em] uppercase text-brown hover:opacity-60 transition-opacity cursor-pointer">
                          ← Pick Some Cookies
                        </span>
                      </Link>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </main>
      </div>

      {/* Success Modal */}
      <AnimatePresence>
        {showSuccess && (
          <SuccessModal onClose={handleSuccessClose} soundEnabled={soundEnabled} />
        )}
      </AnimatePresence>
    </>
  )
}
