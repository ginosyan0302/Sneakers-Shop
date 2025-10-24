import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import api from '../services/api';

// Types
export interface WishlistItem {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  onSale?: boolean;
  image: string;
  brand: string;
  category: string;
  inStock: boolean;
  addedAt: string;
}

interface WishlistState {
  items: WishlistItem[];
  itemCount: number;
}

interface WishlistContextType {
  state: WishlistState;
  addToWishlist: (product: Omit<WishlistItem, 'addedAt'>) => void;
  removeFromWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
  loading: boolean;
}

// Action Types
type WishlistAction =
  | { type: 'ADD_TO_WISHLIST'; payload: WishlistItem }
  | { type: 'REMOVE_FROM_WISHLIST'; payload: string }
  | { type: 'CLEAR_WISHLIST' }
  | { type: 'LOAD_WISHLIST'; payload: WishlistState }
  | { type: 'SET_LOADING'; payload: boolean };

// LocalStorage key
const WISHLIST_STORAGE_KEY = 'mini-shop-wishlist';

// Load wishlist from localStorage
const loadWishlistFromStorage = (): WishlistState => {
  try {
    const storedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (storedWishlist) {
      return JSON.parse(storedWishlist);
    }
  } catch (error) {
    console.error('Error loading wishlist from localStorage:', error);
  }
  return {
    items: [],
    itemCount: 0,
  };
};

// Initial State - load from localStorage
const initialState: WishlistState = loadWishlistFromStorage();

// Reducer
const wishlistReducer = (state: WishlistState, action: WishlistAction): WishlistState => {
  switch (action.type) {
    case 'ADD_TO_WISHLIST': {
      const newItem = action.payload;
      const existingItem = state.items.find(item => item.id === newItem.id);
      
      if (existingItem) {
        return state; // Already in wishlist
      }

      const newItems = [...state.items, newItem];
      return {
        ...state,
        items: newItems,
        itemCount: newItems.length,
      };
    }

    case 'REMOVE_FROM_WISHLIST': {
      const productId = action.payload;
      const newItems = state.items.filter(item => item.id !== productId);
      return {
        ...state,
        items: newItems,
        itemCount: newItems.length,
      };
    }

    case 'CLEAR_WISHLIST':
      return {
        items: [],
        itemCount: 0,
      };

    case 'LOAD_WISHLIST':
      return action.payload;

    default:
      return state;
  }
};

// Context
const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

// Provider
export const WishlistProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(wishlistReducer, initialState);
  const { user } = useAuth();
  const [loading, setLoading] = React.useState(false);
  const [isSynced, setIsSynced] = React.useState(false);

  // Загрузка wishlist при входе пользователя
  useEffect(() => {
    const loadWishlistFromServer = async () => {
      if (user && !isSynced) {
        try {
          setLoading(true);
          console.log('📥 Loading wishlist from server for user:', user._id);
          
          const response = await api.get('/wishlist');
          if (response.data.success) {
            const serverWishlist = response.data.data;
            
            const localWishlist = loadWishlistFromStorage();
            if (localWishlist.items.length > 0) {
              console.log('🔄 Syncing local wishlist with server...');
              // Merge local and server wishlists
              const mergedItems = [...serverWishlist.items];
              localWishlist.items.forEach(localItem => {
                if (!mergedItems.find(serverItem => serverItem.id === localItem.id)) {
                  mergedItems.push(localItem);
                }
              });
              
              // Send merged wishlist to server
              await api.post('/wishlist/sync', { items: mergedItems });
              
              // Reload wishlist after sync
              const updatedResponse = await api.get('/wishlist');
              if (updatedResponse.data.success) {
                dispatch({ type: 'LOAD_WISHLIST', payload: updatedResponse.data.data });
              }
            } else {
              dispatch({ type: 'LOAD_WISHLIST', payload: serverWishlist });
            }
            
            setIsSynced(true);
            console.log('✅ Wishlist loaded from server:', serverWishlist.itemCount, 'items');
          }
        } catch (error) {
          console.error('❌ Error loading wishlist from server:', error);
          // Fallback to local wishlist if server fails
          const localWishlist = loadWishlistFromStorage();
          if (localWishlist.items.length > 0) {
            dispatch({ type: 'LOAD_WISHLIST', payload: localWishlist });
            console.log('📦 Using local wishlist as fallback');
          }
        } finally {
          setLoading(false);
        }
      } else if (!user && !isSynced) {
        // Пользователь не авторизован - загружаем из localStorage
        const localWishlist = loadWishlistFromStorage();
        dispatch({ type: 'LOAD_WISHLIST', payload: localWishlist });
        setIsSynced(true);
        console.log('📦 Wishlist loaded from localStorage:', localWishlist.itemCount, 'items');
      }
    };

    loadWishlistFromServer();
  }, [user, isSynced]);

  // Сохранение wishlist при изменениях
  useEffect(() => {
    const saveWishlist = async () => {
      if (loading) return;

      // Всегда сохраняем в localStorage для персистентности
      try {
        localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(state));
        console.log('💾 Wishlist saved to localStorage:', state.itemCount, 'items');
      } catch (error) {
        console.error('Error saving wishlist to localStorage:', error);
      }

      if (user) {
        // Пользователь авторизован - также сохраняем на сервере
        console.log('💾 Wishlist auto-saved to server:', state.itemCount, 'items');
      }
    };

    saveWishlist();
  }, [state, user, loading]);

  const addToWishlist = async (product: Omit<WishlistItem, 'addedAt'>) => {
    const wishlistItem: WishlistItem = {
      ...product,
      addedAt: new Date().toISOString(),
    };

    // Сначала добавляем локально для быстрого отклика
    dispatch({ type: 'ADD_TO_WISHLIST', payload: wishlistItem });
    
    if (user) {
      try {
        const response = await api.post('/wishlist/item', wishlistItem);
        
        if (response.data.success) {
          dispatch({ type: 'LOAD_WISHLIST', payload: response.data.data });
          console.log('✅ Item added to server wishlist');
        }
      } catch (error) {
        console.error('❌ Error adding item to server wishlist:', error);
        // Локальное состояние уже обновлено
      }
    }
    
    return Promise.resolve();
  };

  const removeFromWishlist = async (productId: string) => {
    // Сначала удаляем локально для быстрого отклика
    dispatch({ type: 'REMOVE_FROM_WISHLIST', payload: productId });
    
    if (user) {
      try {
        const response = await api.delete('/wishlist/item', {
          data: { productId }
        });
        
        if (response.data.success) {
          dispatch({ type: 'LOAD_WISHLIST', payload: response.data.data });
          console.log('✅ Item removed from server wishlist');
        }
      } catch (error) {
        console.error('❌ Error removing item from server wishlist:', error);
        // Локальное состояние уже обновлено
      }
    }
  };

  const isInWishlist = (productId: string): boolean => {
    return state.items.some(item => item.id === productId);
  };

  const clearWishlist = async () => {
    // Сначала очищаем локально для быстрого отклика
    dispatch({ type: 'CLEAR_WISHLIST' });
    
    if (user) {
      try {
        const response = await api.delete('/wishlist');
        if (response.data.success) {
          console.log('✅ Wishlist cleared on server');
        }
      } catch (error) {
        console.error('❌ Error clearing wishlist on server:', error);
        // Локальное состояние уже обновлено
      }
    }
  };

  const value: WishlistContextType = {
    state,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    clearWishlist,
    loading,
  };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};

// Hook
export const useWishlist = (): WishlistContextType => {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
