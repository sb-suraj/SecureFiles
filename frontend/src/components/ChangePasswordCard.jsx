import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const ChangePasswordCard = () => {
    const { changePassword } = useAuth();

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (newPassword.length < 8) {
            return setError("New password must be at least 8 characters");
        }

        if (newPassword !== confirmPassword) {
            return setError("New passwords do not match");
        }

        setLoading(true);

        try {
            const data = await changePassword(currentPassword, newPassword);
            setSuccess(data.message);
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (err) {
            setError(err.response?.data?.message || "Could not change password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="dashboard-card">
            <h3>Change Password</h3>

            <p>Other devices will be signed out after you change it.</p>

            <form className="password-form" onSubmit={handleSubmit}>
                {error && <div className="error">{error}</div>}
                {success && <div className="alert ok-alert">{success}</div>}

                <input
                    type="password"
                    placeholder="Current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="New password (min 8 characters)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                />

                <button className="btn-primary" disabled={loading}>
                    {loading ? "Updating..." : "Update password"}
                </button>
            </form>
        </div>
    );
};

export default ChangePasswordCard;