import { apiRequest } from './apiClient';

export async function getAllCategories() {
  const res = await apiRequest('/categories/get');
  return res.data || [];
}

export async function getCategoryById(id) {
  const res = await apiRequest(`/categories/get/${id}`);
  return res.data;
}

export async function addCategory(payload) {
  const res = await apiRequest('/categories/add', {
    method: 'POST',
    body: payload,
  });
  return res.data;
}

export async function updateCategory(id, payload) {
  const res = await apiRequest(`/categories/update/${id}`, {
    method: 'PUT',
    body: payload,
  });
  return res.data;
}

export async function deleteCategory(id) {
  const res = await apiRequest(`/categories/delete/${id}`, {
    method: 'DELETE',
  });
  return res.data;
}
