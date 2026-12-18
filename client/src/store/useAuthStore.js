// File: frontend/src/store/useAuthStore.js
import { create } from "zustand";
import { axiosInstance, backendUrl } from "../lib/axios.js";
import toast from "react-hot-toast";
import { io } from "socket.io-client";

const errorMessage = (error, fallback) => error.response?.data?.message || fallback;
const AUTH_CHECK_TIMEOUT = 65_000;
let authCheckInFlight = false;

export const useAuthStore = create((set, get) => ({
  authUser: null,
  isSigningUp: false,
  isLoggingIn: false,
  isUpdatingProfile: false,
  isCheckingAuth: true,
  authCheckError: null,
  onlineUsers: [],
  socket: null,

  checkAuth: async () => {
    if (authCheckInFlight) return;
    authCheckInFlight = true;
    set({ isCheckingAuth: true, authCheckError: null });

    try {
      const res = await axiosInstance.get("/auth/check", {
        timeout: AUTH_CHECK_TIMEOUT,
      });

      if (typeof res.data?._id !== "string" || !res.data._id) {
        throw new Error("Unexpected authentication response");
      }

      set({ authUser: res.data });
      get().connectSocket();
    } catch (error) {
      set({ authUser: null });
      const { status, data } = error.response || {};
      if (status === 401 || (status === 404 && data?.message === "User not found")) return;

      const timedOut = error.code === "ECONNABORTED" || error.code === "ETIMEDOUT";
      set({
        authCheckError: timedOut
          ? "Forger's server took too long to respond. It may still be waking up."
          : "We couldn't reach Forger or verify your session. Check your connection and try again.",
      });
    } finally {
      authCheckInFlight = false;
      set({ isCheckingAuth: false });
    }
  },

  signup: async (data) => {
    set({ isSigningUp: true });
    try {
      const res = await axiosInstance.post("/auth/signup", data);
      set({ authUser: res.data });
      toast.success("Account created successfully");
      get().connectSocket();
    } catch (error) {
      toast.error(errorMessage(error, "Unable to create your account. Please try again."));
    } finally {
      set({ isSigningUp: false });
    }
  },

  login: async (data) => {
    set({ isLoggingIn: true });
    try {
      const res = await axiosInstance.post("/auth/login", data);
      set({ authUser: res.data });
      toast.success("Logged in successfully");

      get().connectSocket();
    } catch (error) {
      toast.error(errorMessage(error, "Unable to sign in. Please try again."));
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
    });
    socket.connect();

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
