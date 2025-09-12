import API from "../config/axios";
import type { Order } from "../types/Order";

export const createOrder = async (orderData: any) => {
  const res = await API.post("/orders", orderData);
  return res.data;
};

export const getOrders = async () => {
  const res = await API.get("/orders");
  return res.data;
};

export const getOrderById = async (orderId: string) => {
  const res = await API.get(`/orders/${orderId}`);
  return res.data;
};

export const getOrdersByUser = async (userId: string) => {
  const res = await API.get(`/orders/user/${userId}`);
  return res.data;
};

export const getOrdersByUserWithItems = async (userId: string) => {
  const res = await API.get(`/orders/user/${userId}/full`);
  return res.data;
};

export const updateOrder = async (
  orderId: string,
  updateData: Partial<Order> | FormData
) => {
  const isForm =
    typeof FormData !== "undefined" && updateData instanceof FormData;
  const res = await API.put(`/orders/${orderId}`, updateData, {
    headers: isForm ? { "Content-Type": "multipart/form-data" } : undefined,
  });
  return res.data;
};

export const createVNPayUrl = async (amount: number, orderId?: string) => {
  const params: any = { amount };
  if (orderId) {
    params.orderId = orderId;
  }
  const res = await API.get("/payment/create_payment", { params });
  return res.data;
};

export const checkPayment = async (queryString: string) => {
  const res = await API.get(`/payment/check_payment?${queryString}`);
  return res.data;
};

export const getAllOrders = async () => {
  const res = await API.get("/orders");
  return res.data;
};
