import { create } from 'zustand'

export const PRODUCTS = [
  {
    id: 1,
    name: 'CHOCO CHIP',
    price: 12,
    model: '/models/choco-chip.glb',
    tagline: 'Dark chocolate morsels in every bite',
    note: 'Best Seller',
  },
  {
    id: 2,
    name: 'BLACKY',
    price: 10,
    model: '/models/blacky.glb',
    tagline: 'Rich cocoa velvet for the bold soul',
    note: 'New',
  },
  {
    id: 3,
    name: 'WHITHY',
    price: 15,
    model: '/models/WHITHY.glb',
    tagline: 'Premium white chocolate luxury',
    note: 'Limited',
  },
]

const useCartStore = create((set, get) => ({
  products: PRODUCTS,
  quantities: { 1: 1, 2: 0, 3: 0 },

  incrementQuantity: (id) =>
    set((state) => ({
      quantities: { ...state.quantities, [id]: (state.quantities[id] || 0) + 1 },
    })),

  decrementQuantity: (id) =>
    set((state) => ({
      quantities: {
        ...state.quantities,
        [id]: Math.max(0, (state.quantities[id] || 0) - 1),
      },
    })),

  getTotal: () => {
    const { products, quantities } = get()
    return products.reduce((acc, p) => acc + p.price * (quantities[p.id] || 0), 0)
  },

  getCartItems: () => {
    const { products, quantities } = get()
    return products
      .filter((p) => (quantities[p.id] || 0) > 0)
      .map((p) => ({
        ...p,
        quantity: quantities[p.id],
        subtotal: p.price * quantities[p.id],
      }))
  },
}))

export default useCartStore
