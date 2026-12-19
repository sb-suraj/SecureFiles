import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const verifyUser = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const response = await api.get("/auth/me");
                setUser(response.data.user);
            } catch (error) {
                localStorage.removeItem("token");
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        verifyUser();
    }, []);

    const register = async (name, email, password) => {
        const response = await api.post("/auth/register", {
            name,
            email,
            password
        });

        localStorage.setItem("token", response.data.token);
        setUser(response.data.user);

        return response.data;
    };

    const login = async (email, password) => {
        const response = await api.post("/auth/login", {
            email,
            password
        });

        localStorage.setItem("token", response.data.token);
        setUser(response.data.user);

        return response.data;
    };

        const logout = async () => {
        try {
            await api.post("/auth/logout"); // audit log only, ignore failures
        } catch (error) {
            // token may already be expired, still log out locally
        }

        localStorage.removeItem("token");
        setUser(null);
    };

    const changePassword = async (currentPassword, newPassword) => {
        const response = await api.post("/auth/change-password", {
            currentPassword,
            newPassword
        });

        localStorage.setItem("token", response.data.token);

        return response.data;
    };

    return (
        <AuthContext.Provider
                       value={{ user, loading, register, login, logout, changePassword }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);