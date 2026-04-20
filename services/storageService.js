// services/storageService.js
import AsyncStorage from '@react-native-async-storage/async-storage';

export const storageService = {
  // --- AUTH (ĐĂNG NHẬP) ---
  saveUser: async (userData) => {
    try {
      await AsyncStorage.setItem('@user', JSON.stringify(userData));
    } catch (e) {
      console.error('Lỗi lưu user', e);
    }
  },
  getUser: async () => {
    try {
      const jsonValue = await AsyncStorage.getItem('@user');
      return jsonValue != null ? JSON.parse(jsonValue) : null;
    } catch (e) {
      console.error('Lỗi lấy user', e);
    }
  },
  removeUser: async () => {
    try {
      await AsyncStorage.removeItem('@user');
    } catch (e) {
      console.error('Lỗi xóa user', e);
    }
  },

  // --- CART (GIỎ HÀNG) ---
  saveCart: async (cartData) => {
    try {
      await AsyncStorage.setItem('@cart', JSON.stringify(cartData));
    } catch (e) {
      console.error('Lỗi lưu giỏ hàng', e);
    }
  },
  getCart: async () => {
    try {
      const jsonValue = await AsyncStorage.getItem('@cart');
      return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
      console.error('Lỗi lấy giỏ hàng', e);
      return [];
    }
  },

  // --- ORDERS (ĐƠN HÀNG) ---
  saveOrders: async (ordersData) => {
    try {
      await AsyncStorage.setItem('@orders', JSON.stringify(ordersData));
    } catch (e) {
      console.error('Lỗi lưu đơn hàng', e);
    }
  },
  getOrders: async () => {
    try {
      const jsonValue = await AsyncStorage.getItem('@orders');
      return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
      console.error('Lỗi lấy đơn hàng', e);
      return [];
    }
  }
};