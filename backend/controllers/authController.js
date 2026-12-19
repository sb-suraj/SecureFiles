
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { recordAudit } from "../services/auditService.js";

const generateToken = (user) => {
    return jwt.sign(
        {
            id: user._id,
            role: user.role,
            tv: user.tokenVersion || 0
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1h"
        }
    );
};

// REGISTER
export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        const token = generateToken(user);

        res.status(201).json({
            message: "Registration successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Registration error:", error);

        res.status(500).json({
            message: "Registration failed"
        });
    }
};

// LOGIN
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        }).select("+password");

        // FAILED LOGIN: USER NOT FOUND
        if (!user) {
            await recordAudit(req, {
                action: "LOGIN_FAILURE",
                success: false,
                message: "Failed login attempt",
                metadata: {
                    email: normalizedEmail
                }
            });

            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        // FAILED LOGIN: INCORRECT PASSWORD
        if (!isMatch) {
            await recordAudit(req, {
                action: "LOGIN_FAILURE",
                success: false,
                message: "Failed login attempt",
                metadata: {
                    email: normalizedEmail
                }
            });

            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // SUCCESSFUL LOGIN
        await recordAudit(req, {
            action: "LOGIN_SUCCESS",
            message: "User logged in successfully"
        });

        const token = generateToken(user);

        res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            message: "Login failed"
        });
    }
};
// CHANGE PASSWORD
export const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                message: "Current and new password are required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "New password must contain at least 8 characters"
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                message: "New password must be different from the current one"
            });
        }

        const user = await User.findById(req.user.id).select("+password");

        const isMatch = await bcrypt.compare(currentPassword, user.password);

        if (!isMatch) {
            await recordAudit(req, {
                action: "PASSWORD_CHANGE_FAILURE",
                success: false,
                message: "Password change failed: wrong current password"
            });

            return res.status(400).json({
                message: "Current password is incorrect"
            });
        }

        user.password = await bcrypt.hash(newPassword, 12);
        user.tokenVersion = (user.tokenVersion || 0) + 1; // signs out other devices
        await user.save();

        await recordAudit(req, {
            action: "PASSWORD_CHANGED",
            message: "User changed their password"
        });

        res.status(200).json({
            message: "Password changed successfully",
            token: generateToken(user) // fresh token for this device
        });

    } catch (error) {
        console.error("Change password error:", error);

        res.status(500).json({
            message: "Could not change password"
        });
    }
};

// LOGOUT (records the event; the browser deletes the token)
export const logout = async (req, res) => {
    await recordAudit(req, {
        action: "LOGOUT",
        message: "User logged out"
    });

    res.status(200).json({ message: "Logged out" });
};
