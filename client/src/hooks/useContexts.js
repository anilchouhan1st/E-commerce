import { useContext } from 'react';
import {
  ThemeContext,
  ToastContext,
  AuthContext,
  CatalogContext,
  CartContext,
} from '../context/contextDefs';

function useRequiredContext(ctx, name) {
  const value = useContext(ctx);
  if (!value) {
    throw new Error(`${name} must be used within its Provider`);
  }
  return value;
}

export const useTheme = () => useRequiredContext(ThemeContext, 'useTheme');
export const useToast = () => useRequiredContext(ToastContext, 'useToast');
export const useAuth = () => useRequiredContext(AuthContext, 'useAuth');
export const useCatalog = () => useRequiredContext(CatalogContext, 'useCatalog');
export const useCart = () => useRequiredContext(CartContext, 'useCart');
