import { useState, useEffect, useCallback } from 'react';
import { CartContext } from './contextDefs';
import { useAuth, useToast } from '../hooks/useContexts';
import * as cartService from '../services/cartService';

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [cartItems, setCartItems] = useState([]);
  const [cartUserId, setCartUserId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await cartService.getMyCart();
      setCartItems(Array.isArray(data?.items) ? data.items : []);
      if (data?.user) {
        setCartUserId(data.user);
      }
    } catch (err) {
      if (err.status !== 401) {
        setError(err.message || 'Failed to fetch cart');
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;

    cartService
      .getMyCart()
      .then((data) => {
        if (!active) return;
        setCartItems(Array.isArray(data?.items) ? data.items : []);
        if (data?.user) setCartUserId(data.user);
      })
      .catch((err) => {
        if (!active) return;
        if (err.status !== 401) setError(err.message || 'Failed to load cart');
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const effectiveCartItems = isAuthenticated ? cartItems : [];
  const effectiveUserId = isAuthenticated ? cartUserId : null;

  const addItem = async (productId, quantity = 1, openBag = true) => {
    if (!isAuthenticated) {
      showToast('Please sign in to add items to your shopping bag.', 'warning', 'Sign in required');
      return { requiresAuth: true };
    }

    try {
      const res = await cartService.addToCart(productId, quantity);
      if (res?.cart?.user) {
        setCartUserId(res.cart.user);
      }
      await refreshCart();
      showToast('Added to your shopping bag.', 'success');
      if (openBag) setIsDrawerOpen(true);
      return { success: true };
    } catch (err) {
      showToast(err.message || 'Could not add item to bag.', 'error');
      return { error: err.message };
    }
  };

  const updateQuantity = async (productId, quantity) => {
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1) return;

    try {
      await cartService.updateCartItem(productId, qty);
      setCartItems((prev) =>
        prev.map((item) =>
          item.product?._id === productId ? { ...item, quantity: qty } : item
        )
      );
    } catch (err) {
      showToast(err.message || 'Failed to update quantity', 'error');
      await refreshCart();
    }
  };

  const removeItem = async (itemId) => {
    if (!effectiveUserId || !itemId) {
      showToast('Unable to remove item right now. Please refresh your bag.', 'error');
      return;
    }

    try {
      await cartService.removeCartItem(effectiveUserId, itemId);
      setCartItems((prev) => prev.filter((item) => item._id !== itemId));
      showToast('Item removed from bag.', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to remove item', 'error');
      await refreshCart();
    }
  };

  const clearAll = async () => {
    if (!effectiveUserId) return;
    try {
      await cartService.clearCart(effectiveUserId);
      setCartItems([]);
      showToast('Shopping bag cleared.', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to clear bag', 'error');
    }
  };

  const cartCount = effectiveCartItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const subtotal = effectiveCartItems.reduce(
    (sum, item) => sum + Number(item.product?.price || 0) * (item.quantity || 0),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems: effectiveCartItems,
        cartUserId: effectiveUserId,
        cartCount,
        subtotal,
        loading,
        error,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        refreshCart,
        addItem,
        updateQuantity,
        removeItem,
        clearAll,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
