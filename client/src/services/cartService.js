import { apiRequest } from './apiClient';

export async function getMyCart() {
  const res = await apiRequest('/cart');
  return res.data || { items: [] };
}

export async function addToCart(productId, quantity = 1) {
  return apiRequest('/cart/add', {
    method: 'POST',
    body: { productId, quantity: Number(quantity) },
  });
}

export async function updateCartItem(productId, quantity) {
  return apiRequest('/cart/update', {
    method: 'PUT',
    body: { productId, quantity: Number(quantity) },
  });
}

export async function removeCartItem(userId, itemId) {
  return apiRequest(`/cart/remove/${userId}/${itemId}`, {
    method: 'DELETE',
  });
}

export async function clearCart(userId) {
  return apiRequest(`/cart/remove/${userId}`, {
    method: 'DELETE',
  });
}
