import { useState, useEffect, useCallback } from 'react';
import { CatalogContext } from './contextDefs';
import * as productService from '../services/productService';
import * as categoryService from '../services/categoryService';

export function CatalogProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshCatalog = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [prods, cats] = await Promise.all([
        productService.getAllProducts(),
        categoryService.getAllCategories(),
      ]);
      setProducts(Array.isArray(prods) ? prods : []);
      setCategories(Array.isArray(cats) ? cats.filter((c) => c.isActive !== false) : []);
    } catch (err) {
      setError(err.message || 'Unable to load store catalog.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      productService.getAllProducts(),
      categoryService.getAllCategories(),
    ])
      .then(([prods, cats]) => {
        if (!active) return;
        setProducts(Array.isArray(prods) ? prods : []);
        setCategories(Array.isArray(cats) ? cats.filter((c) => c.isActive !== false) : []);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load store catalog.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <CatalogContext.Provider
      value={{
        products,
        categories,
        loading,
        error,
        refreshCatalog,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}
