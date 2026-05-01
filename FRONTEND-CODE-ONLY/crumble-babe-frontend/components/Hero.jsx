import { Suspense, useRef, useState, useEffect, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, Environment } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import * as THREE from 'three'

// ─── 3D Cookie ────────────────────────────────────────────────────────────────

function HeroCookie({ stage }) {
  const { scene } = useGLTF('/models/choco-chip.glb')

  const cloneLeft  = useMemo(() => scene.clone(true), [scene])
  const cloneRight = useMemo(() => scene.clone(true), [scene])

  const normalScale = useMemo(() => {
    try {
      const box = new THREE.Box3().setFromObject(scene)
      const size = new THREE.Vector3()
      box.getSize(size)
      const maxDim = Math.max(size.x, size.y, size.z)
      return maxDim > 0 ? 2.6 / maxDim : 1
    } catch {
      return 1
    }
  }, [scene])

  const mainRef      = useRef()
  const leftRef      = useRef()
  const rightRef     = useRef()
  const splitElapsed = useRef(null)
  const crackElapsed = useRef(0)

  useFrame((_, delta) => {
    if (stage === 'idle') {
      if (mainRef.current) mainRef.current.rotation.y += delta * 0.45
      splitElapsed.current = null
    }

    if (stage === 'cracking') {
      crackElapsed.current += delta
      if (mainRef.current) {
        mainRef.current.rotation.y += delta * 6
        const pulse = 1 + Math.sin(crackElapsed.current * 30) * 0.06
        mainRef.current.scale.setScalar(normalScale * pulse)
      }
    }

    if (stage === 'splitting') {
      if (splitElapsed.current === null) splitElapsed.current = 0
      splitElapsed.current += delta
      const t    = Math.min(splitElapsed.current * 1.8, 1)
      const ease = 1 - Math.pow(1 - t, 3)

      if (leftRef.current) {
        leftRef.current.position.x = THREE.MathUtils.lerp(0, -2.4, ease)
        leftRef.current.position.y = THREE.MathUtils.lerp(0,  0.6, ease)
        leftRef.current.rotation.z = THREE.MathUtils.lerp(0, -0.45, ease)
        leftRef.current.rotation.y += delta * 1.2
      }
      if (rightRef.current) {
        rightRef.current.position.x = THREE.MathUtils.lerp(0,  2.4, ease)
        rightRef.current.position.y = THREE.MathUtils.lerp(0, -0.6, ease)
        rightRef.current.rotation.z = THREE.MathUtils.lerp(0,  0.45, ease)
        rightRef.current.rotation.y -= delta * 1.2
      }
    }
  })

  const showMain  = stage === 'idle' || stage === 'cracking'
  const showSplit = stage === 'splitting' || stage === 'done'

  return (
    <>
      <group ref={mainRef} scale={normalScale} visible={showMain}>
        <primitive object={scene} />
      </group>
      <group ref={leftRef}  scale={normalScale} visible={showSplit}>
        <primitive object={cloneLeft} />
      </group>
      <group ref={rightRef} scale={normalScale} visible={showSplit}>
        <primitive object={cloneRight} />
      </group>
    </>
  )
}

// ─── Hero Component ───────────────────────────────────────────────────────────

export default function Hero({ onComplete, soundEnabled }) {
  // stages: idle → cracking → splitting → done
  const [stage,      setStage]      = useState('idle')
  const [modelReady, setModelReady] = useState(false)
  const audioRef = useRef(null)

  const triggerCrack = () => {
    if (stage !== 'idle') return

    // ① Start crack — play sound at EXACTLY this moment
    setStage('cracking')
    if (soundEnabled && audioRef.current) {
      audioRef.current.currentTime = 0
      audioRef.current.volume = 0.85
      audioRef.current.play().catch(() => {})
    }

    // ② Short shake → split
    setTimeout(() => setStage('splitting'), 380)

    // ③ Panels clear → signal parent
    setTimeout(() => {
      setStage('done')
      setTimeout(onComplete, 300)
    }, 1600)
  }

  useEffect(() => {
    useGLTF.preload('/models/choco-chip.glb')
    const t = setTimeout(() => setModelReady(true), 900)
    return () => clearTimeout(t)
  }, [])

  const isPanelVisible = stage === 'cracking' || stage === 'splitting' || stage === 'done'

  return (
    <motion.div
      className="fixed inset-0 z-[60] overflow-hidden"
      animate={stage === 'done' ? { opacity: 0 } : { opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.4 }}
    >
      {/* Hidden audio element */}
      <audio ref={audioRef} src="/sounds/sound.mp3" preload="auto" />

      {/* Cream bg */}
      <div className="absolute inset-0 bg-cream" />

      {/* Ambient glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(196,154,108,0.15) 0%, transparent 70%)' }}
      />

      {/* ── 3D Canvas ── */}
      <Canvas
        style={{ position: 'absolute', inset: 0 }}
        camera={{ position: [0, 0, 5.5], fov: 42 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
      >
        <ambientLight intensity={1.1} />
        <directionalLight position={[4, 6, 4]} intensity={2.2} color="#FFF5E1" castShadow />
        <pointLight position={[-3, -2, -2]} intensity={0.7} color="#C49A6C" />
        <spotLight position={[0, 8, 2]} intensity={1.2} angle={0.35} penumbra={0.8} />
        <Suspense fallback={null}>
          <HeroCookie stage={stage} />
          <Environment preset="studio" />
        </Suspense>
      </Canvas>

      {/* ── Brand overlay — idle only ── */}
      <AnimatePresence>
        {stage === 'idle' && modelReady && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center"
          >
            <motion.p
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="font-body text-[10px] tracking-[0.6em] text-brown/40 uppercase mb-3"
            >
              Artisan Cookies
            </motion.p>
            <motion.h1
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.7 }}
              className="font-display text-center select-none leading-[0.88]"
              style={{ fontSize: 'clamp(60px, 12vw, 140px)', color: 'rgba(139,94,60,0.065)' }}
            >
              CRUMBLE
              <br />
              BABE
            </motion.h1>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Flash at crack moment ── */}
      <AnimatePresence>
        {stage === 'cracking' && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'white', zIndex: 20 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.9, 0] }}
            transition={{ duration: 0.35, times: [0, 0.25, 1] }}
          />
        )}
      </AnimatePresence>

      {/* ── Screen Split Panels ── */}
      {isPanelVisible && (
        <>
          {/* Left cream panel slides out left */}
          <motion.div
            className="absolute top-0 left-0 h-full bg-cream z-20"
            style={{ width: '50%' }}
            initial={{ x: 0 }}
            animate={{ x: '-100%' }}
            transition={{ duration: 0.95, ease: [0.76, 0, 0.24, 1], delay: stage === 'cracking' ? 0.32 : 0 }}
          />
          {/* Right brown panel slides out right */}
          <motion.div
            className="absolute top-0 right-0 h-full z-20"
            style={{ width: '50%', background: '#8B5E3C' }}
            initial={{ x: 0 }}
            animate={{ x: '100%' }}
            transition={{ duration: 0.95, ease: [0.76, 0, 0.24, 1], delay: stage === 'cracking' ? 0.32 : 0 }}
          />
          {/* Crack flash line */}
          <motion.div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-full z-30"
            style={{ background: 'rgba(255,245,225,0.9)' }}
            initial={{ scaleY: 0, opacity: 0 }}
            animate={{ scaleY: 1, opacity: [0, 1, 0] }}
            transition={{ duration: 0.4, delay: 0.28 }}
          />
        </>
      )}

      {/* ── CTA Button — idle ── */}
      <AnimatePresence>
        {stage === 'idle' && modelReady && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ delay: 0.65, duration: 0.6 }}
            className="absolute bottom-12 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4"
          >
            <button
              onClick={triggerCrack}
              className="px-8 py-3.5 border border-brown/30 text-brown text-[10px] tracking-[0.4em] font-body uppercase hover:bg-brown hover:text-cream transition-all duration-300 rounded-full"
            >
              Discover The Magic
            </button>
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
              className="text-brown/25"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <polyline points="6,9 12,15 18,9" />
              </svg>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading state */}
      {!modelReady && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <motion.div
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="font-body text-[10px] tracking-[0.5em] text-brown/40 uppercase"
          >
            Loading...
          </motion.div>
        </div>
      )}
    </motion.div>
  )
}
