'use client';

import { useState, useCallback } from 'react';

/**
 * Custom Hook: Cart State Management
 * จัดการตะกร้าสินค้าของลูกค้า
 */
export function useCart() {
  const [items, setItems] = useState([]);

  const addItem = useCallback((menu, specialInstructions = '') => {
    setItems(prev => {
      const existingIndex = prev.findIndex(
        item => item.menuId === menu.id && item.specialInstructions === specialInstructions
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += 1;
        return updated;
      }

      return [...prev, {
        menuId: menu.id,
        menuName: menu.name,
        price: menu.price,
        quantity: 1,
        specialInstructions,
        imageUrl: menu.image_url,
      }];
    });
  }, []);

  const removeItem = useCallback((index) => {
    setItems(prev => prev.filter((_, i) => i !== index));
  }, []);

  const updateQuantity = useCallback((index, quantity) => {
    if (quantity <= 0) {
      setItems(prev => prev.filter((_, i) => i !== index));
      return;
    }
    setItems(prev => {
      const updated = [...prev];
      updated[index].quantity = quantity;
      return updated;
    });
  }, []);

  const updateSpecialInstructions = useCallback((index, instructions) => {
    setItems(prev => {
      const updated = [...prev];
      updated[index].specialInstructions = instructions;
      return updated;
    });
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return {
    items,
    addItem,
    removeItem,
    updateQuantity,
    updateSpecialInstructions,
    clearCart,
    totalItems,
    totalAmount,
  };
}
