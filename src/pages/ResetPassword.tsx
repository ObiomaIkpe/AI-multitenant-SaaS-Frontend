import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../utils/api";

type FormState = { password: string; confirmPassword: string; };

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") ?? "";

  const [form, setForm] = useState<FormState>({ password: "", confirmPassword: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!token) setError("Reset token is missing. Please use the link in your email.");
  }, [token]);

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm(s => ({ ...s, [e.target.name]: e.target.value }));
  }

  function validate() {
    if (!form.password || !form.confirmPassword) { setError("Please fill out both fields."); return false; }
    if (form.password.length < 8) { setError("Password must be at least 8 characters."); return false; }
    if (form.password !== form.confirmPassword) { setError("Passwords do not match."); return false; }
    return true;
  }

  async function onSubmit(e?: React.FormEvent) {
    e?.preventDefault();
    setError(null);
    setSuccess(null);
    if (!validate()) return;
    setLoading(true);
    try {
      const resp = await api.post("/auth/reset-password", {
        token,
        new_password: form.password,
      });
      if (resp.status === 200) {
        setSuccess("Password reset successful! Redirecting to login...");
        setTimeout(() => navigate("/"), 1400);
      } else {
        setError("Unexpected response from server.");
      }
    } catch (err: any) {
      if (err.response?.data?.detail) setError(err.response.data.detail);
      else if (err.response?.status === 410) setError("Token expired. Request a new reset.");
      else setError("Failed to reset password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-md">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
          Reset Your Password
        </h2>

        {error && (
          <div className="bg-red-100 text-red-700 px-4 py-2 rounded mb-4 text-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-100 text-green-700 px-4 py-2 rounded mb-4 text-sm">
            {success}
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <input type="hidden" name="token" value={token} />

          <div className="flex flex-col">
            <label className="text-gray-700 mb-1 font-medium">New Password</label>
            <input
              name="password"
              type="password"
              placeholder="At least 8 characters"
              value={form.password}
              onChange={onChange}
              minLength={8}
              required
              className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-gray-700 mb-1 font-medium">Confirm Password</label>
            <input
              name="confirmPassword"
              type="password"
              placeholder="Repeat new password"
              value={form.confirmPassword}
              onChange={onChange}
              minLength={8}
              required
              className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="flex gap-4 mt-4">
            <button
              type="submit"
              disabled={loading || !token}
              className={`flex-1 py-2 rounded-lg text-white font-medium ${
                loading || !token
                  ? "bg-blue-300 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              } transition-colors`}
            >
              {loading ? "Saving..." : "Reset Password"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/")}
              className="flex-1 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>

        {token && (
          <p className="text-gray-400 mt-4 text-xs break-words">
            Token: <code>{token}</code>
          </p>
        )}
      </div>
    </div>
  );
}
