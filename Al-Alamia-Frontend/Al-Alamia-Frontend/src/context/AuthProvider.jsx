import { useState } from "react";
import AuthContext from "./AuthContext";
import { logoutRequest } from "../services/authServices";

function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("token");
  });

  const login = (authData) => {
    setToken(authData.token);
    setUser(authData.user);

    localStorage.setItem("token", authData.token);
    if (authData.refreshToken) {
      localStorage.setItem("refreshToken", authData.refreshToken);
    }
    localStorage.setItem("user", JSON.stringify(authData.user));
  };

  const updateUser = (updatedData) => {
    setUser((prevUser) => {
      const updatedUser = {
        ...prevUser,
        ...updatedData,
      };

      localStorage.setItem("user", JSON.stringify(updatedUser));

      return updatedUser;
    });
  };

  const logout = () => {
    // Revoke the refresh token on the server (best effort), then clear locally.
    const refreshToken = localStorage.getItem("refreshToken");
    if (refreshToken) {
      logoutRequest(refreshToken).catch(() => {});
    }

    setToken(null);
    setUser(null);

    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;