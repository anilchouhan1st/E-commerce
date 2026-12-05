import { apiRequest } from './apiClient';

export async function placeOrder({ addressId, paymentMethod = 'COD' }) {
  const res = await apiRequest('/order/placeOrder', {
    method: 'POST',
    body: { addressId, paymentMethod },
  });
  return res.order;
}

export async function getMyOrders() {
  const res = await apiRequest('/order/my-orders');
  return res.orders || [];
}

export async function getOrderDetails(orderId) {
  const res = await apiRequest(`/order/${orderId}`);
  return res.order;
}

export async function cancelOrder(orderId) {
  const res = await apiRequest(`/order/${orderId}/cancel`, {
    method: 'PATCH',
  });
  return res.order;
}

export async function getAllOrders({ page = 1, limit = 20 } = {}) {
  return apiRequest(`/order/admin/all?page=${page}&limit=${limit}`);
}

export async function updateOrderStatus(orderId, orderStatus) {
  const res = await apiRequest(`/order/admin/${orderId}/status`, {
    method: 'PATCH',
    body: { orderStatus },
  });
  return res.order;
}
