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

  // Загрузка корзины при входе пользователя
  useEffect(() => {
    const loadCartFromServer = async () => {
      if (user && !isSynced) {
        try {
          setIsLoading(true);
          const userId = user._id; // Используем _id из MongoDB
          console.log('📥 Loading cart from server for user:', userId);
          
          const response = await api.get('/cart');
          if (response.data.success) {
            const serverCart = response.data.data;
            
            const localCart = loadCartFromStorage();
            if (localCart.items.length > 0) {
              console.log('🔄 Syncing local cart with server...');
              await api.post('/cart/sync', { items: localCart.items });
              
              // Перезагружаем корзину после синхронизации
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
        // Пользователь не авторизован - загружаем из localStorage
        const localCart = loadCartFromStorage();
        dispatch({ type: 'LOAD_CART', payload: localCart });
        setIsSynced(true);
        console.log('📦 Cart loaded from localStorage:', localCart.itemCount, 'items');
      }
    };

    loadCartFromServer();
  }, [user, isSynced]);

  // Сохранение корзины при изменениях
  useEffect(() => {
    const saveCart = async () => {
      if (isLoading) return;

      // Всегда сохраняем в localStorage для персистентности
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state));
        console.log('💾 Cart saved to localStorage:', state.itemCount, 'items');
      } catch (error) {
        console.error('Error saving cart to localStorage:', error);
      }

      if (user) {
        // Пользователь авторизован - также сохраняем на сервере
        console.log('💾 Cart auto-saved to server:', state.itemCount, 'items');
      }
    };

    saveCart();
  }, [state, user, isLoading]);

  const addItem = async (item: Omit<CartItem, 'quantity'>) => {
    // Сначала добавляем локально для быстрого отклика
    dispatch({ type: 'ADD_ITEM', payload: item });
    
    if (user) {
      try {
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
          console.log('✅ Item added to server cart');
        }
      } catch (error) {
        console.error('❌ Error adding item to server cart:', error);
        // Локальное состояние уже обновлено
      }
    }
    
    // Возвращаем Promise для правильной работы с await
    return Promise.resolve();
  };

  const removeItem = async (id: string, size: string, color: string) => {
    // Сначала удаляем локально для быстрого отклика
    dispatch({ type: 'REMOVE_ITEM', payload: { id, size, color } });
    
    if (user) {
      try {
        const response = await api.delete('/cart/item', {
          data: { productId: id, size, color }
        });
        
        if (response.data.success) {
          dispatch({ type: 'LOAD_CART', payload: response.data.data });
          console.log('✅ Item removed from server cart');
        }
      } catch (error) {
        console.error('❌ Error removing item from server cart:', error);
        // Локальное состояние уже обновлено
      }
    }
  };

  const updateQuantity = async (id: string, size: string, color: string, quantity: number) => {
    // Сначала обновляем локально для быстрого отклика
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, size, color, quantity } });
    
    if (user) {
      try {
        const response = await api.put('/cart/item', {
          productId: id,
          size,
          color,
          quantity
        });
        
        if (response.data.success) {
          dispatch({ type: 'LOAD_CART', payload: response.data.data });
          console.log('✅ Cart quantity updated on server');
        }
      } catch (error) {
        console.error('❌ Error updating cart on server:', error);
        // Локальное состояние уже обновлено
      }
    }
  };

  const clearCart = async () => {
    // Сначала очищаем локально для быстрого отклика
    dispatch({ type: 'CLEAR_CART' });
    
    if (user) {
      try {
        const response = await api.delete('/cart');
        if (response.data.success) {
          console.log('✅ Cart cleared on server');
        }
      } catch (error) {
        console.error('❌ Error clearing cart on server:', error);
        // Локальное состояние уже обновлено
      }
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


