// File: frontend/src/store/useAuthStore.js
import { create } from "zustand";
import { axiosInstance, backendUrl } from "../lib/axios.js";
import toast from "react-hot-toast";
import { io } from "socket.io-client";

const errorMessage = (error, fallback) => error.response?.data?.message || fallback;
const AUTH_REQUEST_TIMEOUT = 65_000;
const authServiceUnavailable = "Forger's sign-in service is temporarily unavailable. Please try again shortly.";
let authCheckController = null;

export const useAuthStore = create((set, get) => ({
  authUser: null,
  isSigningUp: false,
  isLoggingIn: false,
  isUpdatingProfile: false,
  onlineUsers: [],
  socket: null,

  checkAuth: async () => {
    if (authCheckController || get().authUser) return;
    const controller = new AbortController();
    authCheckController = controller;

    try {
      const res = await axiosInstance.get("/auth/check", {
        timeout: AUTH_REQUEST_TIMEOUT,
        signal: controller.signal,
      });

      if (!controller.signal.aborted && typeof res.data?._id === "string" && res.data._id) {
        set({ authUser: res.data });
        get().connectSocket();
      }
    } catch {
      // Session restoration is optional for visitors to the public pages.
    } finally {
      authCheckController = null;
    }
  },

  signup: async (data) => {
    authCheckController?.abort();
    set({ isSigningUp: true });
    try {
      const res = await axiosInstance.post("/auth/signup", data, { timeout: AUTH_REQUEST_TIMEOUT });
      set({ authUser: res.data });
      toast.success("Account created successfully");
      get().connectSocket();
    } catch (error) {
      toast.error(errorMessage(error, authServiceUnavailable));
    } finally {
      set({ isSigningUp: false });
    }
  },

  login: async (data) => {
    authCheckController?.abort();
    set({ isLoggingIn: true });
    try {
      const res = await axiosInstance.post("/auth/login", data, { timeout: AUTH_REQUEST_TIMEOUT });
      set({ authUser: res.data });
      toast.success("Logged in successfully");

      get().connectSocket();
    } catch (error) {
      toast.error(errorMessage(error, authServiceUnavailable));
    } finally {
      set({ isLoggingIn: false });
    }
  },

  logout: async () => {
    try {
      await axiosInstance.post("/auth/logout");
      set({ authUser: null });
      toast.success("Logged out successfully");
      get().disconnectSocket();
    } catch (error) {
      toast.error(errorMessage(error, "Unable to log out. Please try again."));
    }
  },

  updateProfile: async (data) => {
    set({ isUpdatingProfile: true });
    try {
      const res = await axiosInstance.put("/auth/update-profile", data);
      set({ authUser: res.data });
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(errorMessage(error, "Unable to update your profile. Please try again."));
      return false;
    } finally {
      set({ isUpdatingProfile: false });
    }
    return true;
  },

  connectSocket: () => {
    const { authUser } = get();
    if (!authUser || get().socket?.connected) return;

    const socket = io(backendUrl || window.location.origin, {
      withCredentials: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 10000,
      timeout: 20000,
    });

    set({ socket: socket });

    socket.on("getOnlineUsers", (userIds) => {
      set({ onlineUsers: userIds });
    });
  },
  disconnectSocket: () => {
    get().socket?.disconnect();
    set({ socket: null, onlineUsers: [] });
  },
}));
