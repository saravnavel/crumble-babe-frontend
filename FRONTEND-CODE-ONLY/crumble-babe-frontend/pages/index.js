import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { motion, AnimatePresence } from 'framer-motion'
import Head from 'next/head'
import Navbar from '../components/Navbar'

// Dynamic import — no SSR (Three.js needs browser)
const Hero = dynamic(() => import('../components/Hero'), { ssr: false })
const ProductSection = dynamic(() => import('../components/ProductSection'), { ssr: false })

export default function Home() {
  const [heroComplete, setHeroComplete] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  return (
    <>
      <Head>
        <title>CRUMBLE BABE — Artisan Cookies</title>
        <meta name="description" content="Premium handcrafted cookies. Soft luxury in every bite." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link
          rel="icon"
          href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🍪</text></svg>"
        />
      </Head>

      <div className="bg-cream min-h-screen">
        {/* Navbar — fades in after hero */}
        <AnimatePresence>
          {heroComplete && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <Navbar soundEnabled={soundEnabled} setSoundEnabled={setSoundEnabled} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hero — full-screen 3D intro */}
        {mounted && (
          <AnimatePresence>
            {!heroComplete && (
              <Hero
                onComplete={() => setHeroComplete(true)}
                soundEnabled={soundEnabled}
              />
            )}
          </AnimatePresence>
        )}

        {/* Sound toggle visible on hero too (top-right corner) */}
        {mounted && !heroComplete && (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.5 }}
            onClick={() => setSoundEnabled((v) => !v)}
            className="fixed top-5 right-5 z-[70] w-9 h-9 flex items-center justify-center text-brown/50 hover:text-brown transition-colors"
            title={soundEnabled ? 'Mute' : 'Unmute'}
          >
            {soundEnabled ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M11 5L6 9H2v6h4l5 4V5z" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            )}
          </motion.button>
        )}

        {/* Product Section */}
        <AnimatePresence>
          {heroComplete && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <ProductSection soundEnabled={soundEnabled} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}
