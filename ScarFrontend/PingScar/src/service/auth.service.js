
import api from "../../utils/axios";

// Get currently authenticated user
export const getCurrentUser = async () => {
  try {
    const response = await api.get("/auth/me");
    return response.data;
  } catch (error) {
    console.error("Error fetching current user:", error);
    throw error;
  } 
 
};

// Logout user
export const logoutUser = async () => {
  try {
    const response = await api.post("/auth/logout");
    return response.data;
  } catch (error) {
    console.error("Error logging out user:", error);
    throw error;
  } 
 
};

// Google login
export const googleLogin = () => {
  try {
    window.location.href = `${import.meta.env.VITE_SERVER_URL}/auth/google`;
  } catch (error) {
    console.error("Error during Google login:", error);
    throw error;
  } 
  
};