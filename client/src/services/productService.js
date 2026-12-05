import { apiRequest } from './apiClient';

export async function getAllProducts() {
  const res = await apiRequest('/store/product/get');
  return res.data || [];
}

export async function getProductById(id) {
  const res = await apiRequest(`/store/product/get/${id}`);
  return res.data;
}

export async function addProduct(payload) {
  const res = await apiRequest('/store/product/add/', {
    method: 'POST',
    body: payload,
  });
  return res.data;
}

export async function updateProduct(id, payload) {
  const res = await apiRequest(`/store/product/update/${id}`, {
    method: 'PUT',
    body: payload,
  });
  return res.data;
}

export async function deleteProduct(id) {
  const res = await apiRequest(`/store/product/delete/${id}`, {
    method: 'DELETE',
  });
  return res.data;
}
