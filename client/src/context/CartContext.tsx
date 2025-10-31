import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import api from '../services/api';
import { calculateShipping, calculateTotalWithShipping } from '../utils/shipping';

// Types
export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  size: string;
  color: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
  shipping: number;
  totalWithShipping: number;
}

interface CartContextType {
  state: CartState;
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (id: string, size: string, color: string) => void;
  updateQuantity: (id: string, size: string, color: string, quantity: number) => void;
  clearCart: () => void;
}

// Action Types
type CartAction =
  | { type: 'ADD_ITEM'; payload: Omit<CartItem, 'quantity'> }
  | { type: 'REMOVE_ITEM'; payload: { id: string; size: string; color: string } }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; size: string; color: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'LOAD_CART'; payload: CartState };

// LocalStorage key
const CART_STORAGE_KEY = 'mini-shop-cart';

// Load cart from localStorage
const loadCartFromStorage = (): CartState => {
  try {
    const storedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (storedCart) {
      return JSON.parse(storedCart);
    }
  } catch (error) {
    console.error('Error loading cart from localStorage:', error);
  }
  return {
    items: [],
    total: 0,
    itemCount: 0,
    shipping: 0,
    totalWithShipping: 0,
  };
};

// Initial State - load from localStorage
const initialState: CartState = loadCartFromStorage();

// Reducer
const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { id, size, color } = action.payload;
      const existingItemIndex = state.items.findIndex(
        item => item.id === id && item.size === size && item.color === color
      );

      let newItems;
      if (existingItemIndex > -1) {
        newItems = state.items.map((item, index) =>
          index === existingItemIndex
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        newItems = [...state.items, { ...action.payload, quantity: 1 }];
      }

      const total = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const itemCount = newItems.reduce((sum, item) => sum + item.quantity, 0);
      const shipping = calculateShipping(total).cost;
      const totalWithShipping = total + shipping;

      return {
        ...state,
        items: newItems,
        total,
        itemCount,
        shipping,
        totalWithShipping,
      };
    }

    case 'REMOVE_ITEM': {
      const { id, size, color } = action.payload;
      const newItems = state.items.filter(
        item => !(item.id === id && item.size === size && item.color === color)
      );

      const total = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const itemCount = newItems.reduce((sum, item) => sum + item.quantity, 0);
      const shipping = calculateShipping(total).cost;
      const totalWithShipping = total + shipping;

      return {
        ...state,
        items: newItems,
        total,
        itemCount,
        shipping,
        totalWithShipping,
      };
    }

    case 'UPDATE_QUANTITY': {
      const { id, size, color, quantity } = action.payload;
      
      if (quantity <= 0) {
        return cartReducer(state, { type: 'REMOVE_ITEM', payload: { id, size, color } });
      }

      const newItems = state.items.map(item =>
        item.id === id && item.size === size && item.color === color
          ? { ...item, quantity }
          : item
      );

      const total = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      const itemCount = newItems.reduce((sum, item) => sum + item.quantity, 0);
      const shipping = calculateShipping(total).cost;
      const totalWithShipping = total + shipping;

      return {
        ...state,
        items: newItems,
        total,
        itemCount,
        shipping,
        totalWithShipping,
      };
    }

    case 'CLEAR_CART':
      return {
        items: [],
        total: 0,
        itemCount: 0,
        shipping: 0,
        totalWithShipping: 0,
      };

    case 'LOAD_CART': {
      const payload = action.payload;
      const shipping = calculateShipping(payload.total).cost;
      const totalWithShipping = payload.total + shipping;
      
      return {
        ...payload,
        shipping,
        totalWithShipping,
      };
    }

    default:
      return state;
  }
};

// Context
const CartContext = createContext<CartContextType | undefined>(undefined);

// Provider
export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const { user } = useAuth();
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSynced, setIsSynced] = React.useState(false);

  // Load cart when user logs in
  useEffect(() => {
    const loadCartFromServer = async () => {
      if (user && !isSynced) {
        try {
          setIsLoading(true);
          const userId = user._id; // Use _id from MongoDB
          console.log('📥 Loading cart from server for user:', userId);
          
          const response = await api.get('/cart');
          if (response.data.success) {
            const serverCart = response.data.data;
            
            const localCart = loadCartFromStorage();
            if (localCart.items.length > 0) {
              console.log('🔄 Syncing local cart with server...');
              await api.post('/cart/sync', { items: localCart.items });
              
              // Reload cart after sync
              const updatedResponse = await api.get('/cart');
              if (updatedResponse.data.success) {
                dispatch({ type: 'LOAD_CART', payload: updatedResponse.data.data });
              }
            } else {
              dispatch({ type: 'LOAD_CART', payload: serverCart });
            }
            
            setIsSynced(true);
            console.log('✅ Cart loaded from server:', serverCart.itemCount, 'items');
          }
        } catch (error) {
          console.error('❌ Error loading cart from server:', error);
          // Fallback to local cart if server fails
          const localCart = loadCartFromStorage();
          if (localCart.items.length > 0) {
            dispatch({ type: 'LOAD_CART', payload: localCart });
            console.log('📦 Using local cart as fallback');
          }
        } finally {
          setIsLoading(false);
        }
      } else if (!user && !isSynced) {
        // User not authenticated - load from localStorage
        const localCart = loadCartFromStorage();
        dispatch({ type: 'LOAD_CART', payload: localCart });
        setIsSynced(true);
        console.log('📦 Cart loaded from localStorage:', localCart.itemCount, 'items');
      }
    };

    loadCartFromServer();
  }, [user, isSynced]);

  // Save cart on changes with debounce
  useEffect(() => {
    // Skip auto-save if we just loaded from server
    if (!isSynced) return;

    const timeoutId = setTimeout(async () => {
      if (isLoading) return;

      // Always save to localStorage for persistence
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state));
        console.log('💾 Cart saved to localStorage:', state.itemCount, 'items');
      } catch (error) {
        console.error('Error saving cart to localStorage:', error);
      }

      if (user) {
        // User authenticated - also save to server via sync
        try {
          console.log('💾 Cart auto-saving to server:', state.itemCount, 'items');
          const response = await api.post('/cart/sync', { items: state.items });
          if (response.data.success) {
            console.log('✅ Cart auto-saved to server successfully');
          }
        } catch (error) {
          console.error('❌ Error auto-saving cart to server:', error);
          // Silent failure - cart already in localStorage
        }
      }
    }, 1000); // 1 second debounce

    return () => clearTimeout(timeoutId);
  }, [state, user, isLoading, isSynced]);

  const addItem = async (item: Omit<CartItem, 'quantity'>) => {
    console.log('🛒 [addItem] Adding item to cart:', item.name, item.size, item.color);
    
    // First add locally for quick response
    dispatch({ type: 'ADD_ITEM', payload: item });
    
    // Calculate new state immediately after dispatch
    // We need to get the updated state to save it
    const currentItems = state.items;
    const { id, size, color } = item;
    const existingItemIndex = currentItems.findIndex(
      cartItem => cartItem.id === id && cartItem.size === size && cartItem.color === color
    );

    let newItems;
    if (existingItemIndex > -1) {
      newItems = currentItems.map((cartItem, index) =>
        index === existingItemIndex
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      );
    } else {
      newItems = [...currentItems, { ...item, quantity: 1 }];
    }

    const total = newItems.reduce((sum, cartItem) => sum + (cartItem.price * cartItem.quantity), 0);
    const itemCount = newItems.reduce((sum, cartItem) => sum + cartItem.quantity, 0);
    const shipping = calculateShipping(total).cost;
    const totalWithShipping = total + shipping;

    const newState = {
      items: newItems,
      total,
      itemCount,
      shipping,
      totalWithShipping,
    };
    
    // Save to localStorage immediately (don't wait for useEffect debounce)
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(newState));
      console.log('💾 [addItem] Cart saved to localStorage immediately:', itemCount, 'items');
    } catch (error) {
      console.error('❌ [addItem] Error saving to localStorage:', error);
    }
    
    if (user) {
      try {
        console.log('💾 [addItem] Saving to server for authenticated user');
        const response = await api.post('/cart/item', {
          productId: item.id,
          name: item.name,
          price: item.price,
          image: item.image,
          size: item.size,
          color: item.color,
          quantity: 1
        });
        
        if (response.data.success) {
          dispatch({ type: 'LOAD_CART', payload: response.data.data });
          console.log('✅ [addItem] Item added to server cart successfully');
        }
      } catch (error: any) {
        console.error('❌ [addItem] Error adding item to server cart:', error.message || error);
        // Local state already updated and saved to localStorage
      }
    } else {
      console.log('📦 [addItem] User not authenticated - saved only to localStorage');
    }
    
    // Return Promise for proper await handling
    return Promise.resolve();
  };

  const removeItem = async (id: string, size: string, color: string) => {
    console.log('🗑️ [removeItem] Removing item from cart:', id, size, color);
    
    // First remove locally for quick response
    dispatch({ type: 'REMOVE_ITEM', payload: { id, size, color } });
    
    // Calculate new state immediately
    const newItems = state.items.filter(
      item => !(item.id === id && item.size === size && item.color === color)
    );

    const total = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const itemCount = newItems.reduce((sum, item) => sum + item.quantity, 0);
    const shipping = calculateShipping(total).cost;
    const totalWithShipping = total + shipping;

    const newState = {
      items: newItems,
      total,
      itemCount,
      shipping,
      totalWithShipping,
    };
    
    // Save to localStorage immediately
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(newState));
      console.log('💾 [removeItem] Cart saved to localStorage immediately:', itemCount, 'items');
    } catch (error) {
      console.error('❌ [removeItem] Error saving to localStorage:', error);
    }
    
    if (user) {
      try {
        console.log('💾 [removeItem] Removing from server for authenticated user');
        const response = await api.delete('/cart/item', {
          data: { productId: id, size, color }
        });
        
        if (response.data.success) {
          dispatch({ type: 'LOAD_CART', payload: response.data.data });
          console.log('✅ [removeItem] Item removed from server cart successfully');
        }
      } catch (error: any) {
        console.error('❌ [removeItem] Error removing item from server cart:', error.message || error);
        // Local state already updated and saved to localStorage
      }
    } else {
      console.log('📦 [removeItem] User not authenticated - saved only to localStorage');
    }
  };

  const updateQuantity = async (id: string, size: string, color: string, quantity: number) => {
    console.log('🔄 [updateQuantity] Updating quantity:', id, size, color, quantity);
    
    if (quantity <= 0) {
      return removeItem(id, size, color);
    }

    // First update locally for quick response
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, size, color, quantity } });
    
    // Calculate new state immediately
    const newItems = state.items.map(item =>
      item.id === id && item.size === size && item.color === color
        ? { ...item, quantity }
        : item
    );

    const total = newItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const itemCount = newItems.reduce((sum, item) => sum + item.quantity, 0);
    const shipping = calculateShipping(total).cost;
    const totalWithShipping = total + shipping;

    const newState = {
      items: newItems,
      total,
      itemCount,
      shipping,
      totalWithShipping,
    };
    
    // Save to localStorage immediately
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(newState));
      console.log('💾 [updateQuantity] Cart saved to localStorage immediately:', itemCount, 'items');
    } catch (error) {
      console.error('❌ [updateQuantity] Error saving to localStorage:', error);
    }
    
    if (user) {
      try {
        console.log('💾 [updateQuantity] Updating on server for authenticated user');
        const response = await api.put('/cart/item', {
          productId: id,
          size,
          color,
          quantity
        });
        
        if (response.data.success) {
          dispatch({ type: 'LOAD_CART', payload: response.data.data });
          console.log('✅ [updateQuantity] Cart quantity updated on server successfully');
        }
      } catch (error: any) {
        console.error('❌ [updateQuantity] Error updating cart on server:', error.message || error);
        // Local state already updated and saved to localStorage
      }
    } else {
      console.log('📦 [updateQuantity] User not authenticated - saved only to localStorage');
    }
  };

  const clearCart = async () => {
    console.log('🗑️ [clearCart] Clearing entire cart');
    
    // First clear locally for quick response
    dispatch({ type: 'CLEAR_CART' });
    
    const emptyState = {
      items: [],
      total: 0,
      itemCount: 0,
      shipping: 0,
      totalWithShipping: 0,
    };
    
    // Save to localStorage immediately
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(emptyState));
      console.log('💾 [clearCart] Cart cleared in localStorage immediately');
    } catch (error) {
      console.error('❌ [clearCart] Error clearing localStorage:', error);
    }
    
    if (user) {
      try {
        console.log('💾 [clearCart] Clearing on server for authenticated user');
        const response = await api.delete('/cart');
        if (response.data.success) {
          console.log('✅ [clearCart] Cart cleared on server successfully');
        }
      } catch (error: any) {
        console.error('❌ [clearCart] Error clearing cart on server:', error.message || error);
        // Local state already updated and saved to localStorage
      }
    } else {
      console.log('📦 [clearCart] User not authenticated - cleared only from localStorage');
    }
  };

  const value: CartContextType = {
    state,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// Hook
export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};


