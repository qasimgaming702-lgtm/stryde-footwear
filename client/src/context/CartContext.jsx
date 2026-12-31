import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'stryde_cart_v1';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage quota
    }
  }, [items]);

  const addItem = ({ product, sizeUk, color, quantity = 1, maxStock = 99 }) => {
    const key = `${product.id}__${sizeUk}__${color}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key
            ? { ...i, quantity: Math.min(maxStock, i.quantity + quantity), maxStock }
            : i
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          brand: product.brand,
          image: product.primaryImage || product.images?.[0]?.url || '',
          sizeUk: String(sizeUk),
          color: color || product.colors?.[0]?.name || 'Core Black',
          unitPrice: Number(product.effectivePrice ?? product.regularPrice),
          regularPrice: Number(product.regularPrice),
          quantity: Math.min(maxStock, Math.max(1, quantity)),
          maxStock: Number(maxStock),
        },
      ];
    });
    setIsDrawerOpen(true);
  };

  const updateQuantity = (key, quantity) => {
    setItems((prev) =>
      prev
        .map((i) => {
          if (i.key !== key) return i;
          const next = Math.max(0, Math.min(i.maxStock || 99, quantity));
          return { ...i, quantity: next };
        })
        .filter((i) => i.quantity > 0)
    );
  };

  const removeItem = (key) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  };

  const clearCart = () => setItems([]);

  const summary = useMemo(() => {
    const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
    const regularSubtotal = items.reduce((sum, i) => sum + i.regularPrice * i.quantity, 0);
    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const discount = Math.max(0, regularSubtotal - subtotal);
    const shipping = subtotal === 0 || subtotal >= 150 ? 0 : 12;
    const grandTotal = subtotal + shipping;
    return { itemCount, regularSubtotal, subtotal, discount, shipping, grandTotal };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        summary,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
