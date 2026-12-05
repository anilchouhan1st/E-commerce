import { apiRequest } from './apiClient';

export async function getAddresses() {
  const res = await apiRequest('/address/get');
  return res.addresses || [];
}

export async function addAddress(payload) {
  const res = await apiRequest('/address/add', {
    method: 'POST',
    body: payload,
  });
  return res.address;
}

export async function updateAddress(addressId, payload) {
  const res = await apiRequest(`/address/update/${addressId}`, {
    method: 'PUT',
    body: payload,
  });
  return res.address;
}

export async function deleteAddress(addressId) {
  return apiRequest(`/address/delete/${addressId}`, {
    method: 'DELETE',
  });
}
