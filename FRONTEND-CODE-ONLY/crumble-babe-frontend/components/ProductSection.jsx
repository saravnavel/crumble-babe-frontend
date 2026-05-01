import { Suspense, useRef, useState, useMemo, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, Environment } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import * as THREE from 'three'
import { useRouter } from 'next/router'
import useCartStore from '../store/cart'

// ─── 3D Cookie Model ──────────────────────────────────────────────────────────

import { useLoader } from '@react-three/fiber'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader'

function ModelPrimitive({ scene, isActive, hovered }) {
  const clone = useMemo(() => scene.clone(true), [scene])
  const ref = useRef()

  const normalScale = useMemo(() => {
    try {
      const box = new THREE.Box3().setFromObject(scene)
      const size = new THREE.Vector3()
      box.getSize(size)
      const maxDim = Math.max(size.x, size.y, size.z)
      return maxDim > 0 ? 2.0 / maxDim : 1
    } catch {
      return 1
    }
  }, [scene])

  const currentScale = useRef(normalScale)

  useFrame((state, delta) => {
    if (!ref.current) return
    const rotSpeed = hovered ? 1.4 : isActive ? 0.65 : 0.25
    ref.current.rotation.y += delta * rotSpeed
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.9 + scene.uuid.length) * 0.08
    const targetScale = hovered ? normalScale * 1.08 : normalScale
    currentScale.current = THREE.MathUtils.lerp(currentScale.current, targetScale, delta * 5)
    ref.current.scale.setScalar(currentScale.current)
  })

  return (
    <group ref={ref} scale={normalScale}>
      <primitive object={clone} />
    </group>
  )
}

function FBXModelWrapper({ modelPath, isActive, hovered }) {
  const fbx = useLoader(FBXLoader, modelPath)
  return <ModelPrimitive scene={fbx} isActive={isActive} hovered={hovered} />
}

function GLTFModelWrapper({ modelPath, isActive, hovered }) {
  const { scene } = useGLTF(modelPath)
  return <ModelPrimitive scene={scene} isActive={isActive} hovered={hovered} />
}

function CookieModel({ modelPath, isActive, hovered }) {
  const isFBX = modelPath.includes('WHITHY')
  return isFBX ? <FBXModelWrapper modelPath={modelPath} isActive={isActive} hovered={hovered} /> : <GLTFModelWrapper modelPath={modelPath} isActive={isActive} hovered={hovered} />
}

// ─── Product Canvas ───────────────────────────────────────────────────────────

function ProductCanvas({ product, isActive, hovered }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 4.5], fov: 40 }}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 1.5]}
      style={{ width: '100%', height: '100%' }}
    >
      <ambientLight intensity={1.2} />
      <directionalLight position={[3, 5, 3]} intensity={2} color="#FFF5E1" />
      <pointLight position={[-2, -2, 1]} intensity={0.5} color="#C49A6C" />
      <spotLight position={[0, 6, 2]} intensity={0.8} angle={0.4} penumbra={0.8} />
      <Suspense fallback={null}>
        <CookieModel modelPath={product.model} isActive={isActive} hovered={hovered} />
        <Environment preset="studio" />
      </Suspense>
    </Canvas>
  )
}

// ─── Product Card ─────────────────────────────────────────────────────────────

function ProductCard({ product, isActive, quantity, onIncrement, onDecrement, onBuyNow }) {
  const [hovered, setHovered] = useState(false)
  const total = product.price * quantity

  return (
    <div className="w-full flex-shrink-0 px-4 md:px-8">
      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-20 items-center min-h-[80vh] py-10">

        {/* 3D Viewer */}
        <motion.div
          className="relative h-64 sm:h-80 md:h-[420px] cursor-grab active:cursor-grabbing"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: isActive ? 1 : 0.3, scale: isActive ? 1 : 0.95 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <ProductCanvas product={product} isActive={isActive} hovered={hovered} />
          <div
            className="absolute inset-0 -z-10 rounded-full blur-3xl scale-50 transition-opacity duration-500 pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(196,154,108,0.3) 0%, transparent 70%)',
              opacity: hovered ? 0.8 : 0.35,
            }}
          />
        </motion.div>

        {/* Product Info */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: isActive ? 1 : 0, x: isActive ? 0 : 30 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-6 md:gap-7"
        >
          {product.note && (
            <span className="inline-flex self-start px-3 py-1 text-[10px] tracking-[0.3em] uppercase font-body text-brown/70 border border-brown/20 rounded-full">
              {product.note}
            </span>
          )}

          <div>
            <p className="font-body text-[10px] tracking-[0.5em] text-brown/40 uppercase mb-1.5">
              Signature Cookie
            </p>
            <h3
              className="font-display leading-tight text-brown mb-2"
              style={{ fontSize: 'clamp(36px, 5vw, 60px)' }}
            >
              {product.name}
            </h3>
            <p className="font-body text-sm text-brown/55 leading-relaxed">
              {product.tagline}
            </p>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-2">
            <span className="font-display text-4xl text-brown">${product.price}</span>
            <span className="font-body text-xs text-brown/40">/ box</span>
          </div>

          {/* Quantity Selector */}
          <div className="flex items-center gap-5">
            <span className="font-body text-[10px] tracking-[0.35em] text-brown/45 uppercase">
              Quantity
            </span>
            <div className="flex items-center border border-brown/20 rounded-full overflow-hidden h-10">
              <button
                onClick={onDecrement}
                className="w-10 h-10 flex items-center justify-center text-brown text-lg hover:bg-brown/6 transition-colors active:bg-brown/12"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <AnimatePresence mode="wait">
                <motion.span
                  key={quantity}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.15 }}
                  className="w-10 text-center font-body text-sm text-brown tabular-nums"
                >
                  {quantity}
                </motion.span>
              </AnimatePresence>
              <button
                onClick={onIncrement}
                className="w-10 h-10 flex items-center justify-center text-brown text-lg hover:bg-brown/6 transition-colors active:bg-brown/12"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>

          {/* Dynamic Total */}
          <AnimatePresence mode="wait">
            <motion.p
              key={total}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="font-body text-[11px] text-brown/45"
            >
              Total:{' '}
              <span className="font-semibold text-brown text-sm">${total}</span>
            </motion.p>
          </AnimatePresence>

          {/* Buy Now */}
          <motion.button
            onClick={onBuyNow}
            disabled={quantity === 0}
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.02 }}
            className="relative overflow-hidden py-4 px-8 bg-brown text-cream font-body text-[11px] tracking-[0.35em] uppercase rounded-2xl hover:bg-brown-dark transition-colors duration-300 disabled:opacity-30 disabled:cursor-not-allowed self-start shadow-lg"
            style={{ boxShadow: '0 8px 30px rgba(139,94,60,0.3)' }}
          >
            Buy Now →
          </motion.button>
        </motion.div>
      </div>
    </div>
  )
}

// ─── Product Section ──────────────────────────────────────────────────────────

export default function ProductSection() {
  const router = useRouter()
  const { products, quantities, incrementQuantity, decrementQuantity, getTotal, getCartItems } = useCartStore()
  const [activeIndex, setActiveIndex] = useState(0)

  const handleBuyNow = () => router.push('/checkout')
  const goPrev = () => setActiveIndex((i) => Math.max(0, i - 1))
  const goNext = () => setActiveIndex((i) => Math.min(products.length - 1, i + 1))

  // Keyboard arrows
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'ArrowLeft') goPrev()
      if (e.key === 'ArrowRight') goNext()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // Preload all models
  useEffect(() => {
    products.forEach((p) => {
      if (!p.model.includes('WHITHY')) {
        useGLTF.preload(p.model)
      }
    })
  }, [products])

  const cartTotal = getTotal()
  const cartItems = getCartItems()

  return (
    <section className="min-h-screen bg-cream relative">

      {/* Section Header */}
      <motion.div
        className="text-center pt-28 pb-4 px-4"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="font-body text-[10px] tracking-[0.6em] text-brown/35 uppercase mb-4">
          Handcrafted Collection
        </p>
        <h2 className="font-display text-brown" style={{ fontSize: 'clamp(36px, 7vw, 80px)' }}>
          Baked With <em>Love</em>
        </h2>
        <div className="w-12 h-px bg-brown/20 mx-auto mt-5" />
      </motion.div>

      {/* Tab Nav */}
      <div className="flex justify-center gap-1 mt-6 px-4">
        {products.map((p, i) => (
          <button
            key={p.id}
            onClick={() => setActiveIndex(i)}
            className={`relative px-5 py-2 text-[10px] tracking-[0.3em] uppercase font-body rounded-full transition-all duration-300 ${activeIndex === i ? 'text-cream' : 'text-brown/45 hover:text-brown/70'
              }`}
          >
            {activeIndex === i && (
              <motion.div
                layoutId="tabBg"
                className="absolute inset-0 bg-brown rounded-full"
                transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              />
            )}
            <span className="relative z-10">{p.name}</span>
          </button>
        ))}
      </div>

      {/* Carousel */}
      <div className="overflow-hidden relative">
        <div
          className="flex"
          style={{
            transform: `translateX(-${activeIndex * 100}%)`,
            transition: 'transform 0.75s cubic-bezier(0.76, 0, 0.24, 1)',
          }}
        >
          {products.map((product, i) => (
            <ProductCard
              key={product.id}
              product={product}
              isActive={activeIndex === i}
              quantity={quantities[product.id] || 0}
              onIncrement={() => incrementQuantity(product.id)}
              onDecrement={() => decrementQuantity(product.id)}
              onBuyNow={handleBuyNow}
            />
          ))}
        </div>
      </div>

      {/* Arrow + Dot Nav */}
      <div className="flex justify-center items-center gap-4 -mt-4 mb-6">
        <button
          onClick={goPrev}
          disabled={activeIndex === 0}
          aria-label="Previous product"
          className="w-10 h-10 rounded-full border border-brown/20 flex items-center justify-center text-brown/60 hover:text-brown hover:border-brown/40 transition-all disabled:opacity-20"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <polyline points="15,18 9,12 15,6" />
          </svg>
        </button>

        <div className="flex items-center gap-2">
          {products.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              aria-label={`Go to product ${i + 1}`}
              className="transition-all duration-300 rounded-full bg-brown"
              style={{ width: activeIndex === i ? 24 : 6, height: 6, opacity: activeIndex === i ? 1 : 0.2 }}
            />
          ))}
        </div>

        <button
          onClick={goNext}
          disabled={activeIndex === products.length - 1}
          aria-label="Next product"
          className="w-10 h-10 rounded-full border border-brown/20 flex items-center justify-center text-brown/60 hover:text-brown hover:border-brown/40 transition-all disabled:opacity-20"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <polyline points="9,18 15,12 9,6" />
          </svg>
        </button>
      </div>

      {/* Cart Summary Bar */}
      <AnimatePresence>
        {cartTotal > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mx-4 md:mx-auto md:max-w-xl mb-16 p-6 rounded-2xl border border-brown/12 bg-brown/4"
          >
            <h3 className="font-display text-lg text-brown mb-4">Your Selection</h3>
            <div className="space-y-2 mb-4">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between text-sm font-body text-brown/75">
                  <span>
                    {item.name} <span className="text-brown/40">× {item.quantity}</span>
                  </span>
                  <span>${item.subtotal}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center pt-4 border-t border-brown/15 mb-5">
              <span className="font-display text-brown">Total</span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={cartTotal}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="font-display text-3xl text-brown"
                >
                  ${cartTotal}
                </motion.span>
              </AnimatePresence>
            </div>
            <button
              onClick={handleBuyNow}
              className="w-full py-4 bg-brown text-cream font-body text-[11px] tracking-[0.35em] uppercase rounded-xl hover:bg-brown-dark transition-colors"
            >
              Proceed to Checkout
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Disclaimer */}
      <div className="text-center pb-10 px-4">
        <p className="font-body text-[10px] text-brown/25 max-w-sm mx-auto leading-relaxed">
          * All cookies are handmade to order. Delivery subject to availability.
          Crumble Babe does not guarantee same-day delivery.
        </p>
      </div>
    </section>
  )
}
