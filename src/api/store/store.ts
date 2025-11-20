/* eslint-disable no-unused-vars */
"use client";
import { create } from "zustand";
import {
  GetAllStateApi,
  quickDeliveryConfigurationApi,
  unreadCountCustomerNotificationsApi,
  GetAllCityByStateIdApi,
} from "../setting";
import { getLocalStorage, setLocalStorage } from "@/factory/DIT";
import { DIT_Config } from "@/config";

interface DataStore {
  latLong: Record<string, any>;
  fetchLatLong: (data: any) => Promise<void>;

  priceWithTax: boolean;
  setPriceWithTax: (price: boolean) => void;

  CartCounter: number;
  setCartCount: (count: number) => void;

  NotificationCounter: number;
  setNotificationCount: (count: number) => void;

  CurrentLocationString: string;
  setCurrentLocationString: (cr: string) => void;

  WarehouseId: Record<string, any>;
  setWarehouseId: (data: any) => void;

  isVisible: boolean;
  showMenu: () => void;
  hideMenu: () => void;

  OrderDeliveryType: number;
  fetchOrderDeliveryType: (data: any) => Promise<void>;

  quickDeliveryConfiguration: Record<string, any>;
  fetchquickDeliveryConfiguration: (data: any) => Promise<void>;

  GetAllState: Record<string, any>;
  fetchGetAllState: (data: any) => Promise<void>;

  GetAllCityByStateId: Record<string, any>;
  fetchGetAllCityByStateId: (id: any) => Promise<void>;

  unreadCountCustomerNotifications: Record<string, any>;
  fetchunreadCountCustomerNotifications: (data: any) => Promise<void>;
}

export const useDataStore =
  create<
    DataStore>
    ((set) => ({
      latLong: {},
      fetchLatLong: async (data) => {
        set({ latLong: await data });
      },

      priceWithTax: getLocalStorage(DIT_Config.PRICE_WITH_TAX) === "true",
      setPriceWithTax: (price: boolean) => {
        set({ priceWithTax: price });
      },

      CartCounter: 0,
      setCartCount: (count) => set({ CartCounter: count }),

      NotificationCounter: 0,
      setNotificationCount: (count) => set({ NotificationCounter: count }),

      CurrentLocationString: getLocalStorage(DIT_Config.OUTLET_ADDRESS_SELECTED),
      setCurrentLocationString: (cr) => set({ CurrentLocationString: cr }),

      WarehouseId: null,
      setWarehouseId: (data) => set({ WarehouseId: data }),

      isVisible: false,
      showMenu: () => set({ isVisible: true }),
      hideMenu: () => set({ isVisible: false }),

      OrderDeliveryType: Number(getLocalStorage(DIT_Config.ORDER_DELIVERY_TYPE)) || 1,
      fetchOrderDeliveryType: async (data) => {
        setLocalStorage(DIT_Config.ORDER_DELIVERY_TYPE, data);
        set({ OrderDeliveryType: await data });
      },

      quickDeliveryConfiguration: {},
      fetchquickDeliveryConfiguration: async (data) => {
        const res = await quickDeliveryConfigurationApi(data);
        set({ quickDeliveryConfiguration: await res });
      },

      GetAllState: {},
      fetchGetAllState: async () => {
        const res = await GetAllStateApi();
        set({ GetAllState: await res?.data });
      },

      GetAllCityByStateId: {},
      fetchGetAllCityByStateId: async (id) => {
        const res = await GetAllCityByStateIdApi(id);
        set({ GetAllCityByStateId: await res?.data });
      },

      unreadCountCustomerNotifications: {},
      fetchunreadCountCustomerNotifications: async () => {
        const res = await unreadCountCustomerNotificationsApi();
        set({ unreadCountCustomerNotifications: await res?.data });
      },
    }));
