import React, { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { Camera, Mail, Phone, Globe, Layout as LayoutIcon } from "lucide-react";
import { api } from "../utils/api";
import { LoadingSpinner } from "../components/Loading";
import { toast } from "../components/Toast";
import i18n from "../utils/i18n";

export const ProfilePage = () => {
  const { user, setUser } = useAuth();
  const [profile, setProfile] = useState(user || {});
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  // Compare only the fields that are in the form
  const hasChanges =
    profile.firstName !== (user?.firstName || "") ||
    profile.lastName !== (user?.lastName || "") ||
    profile.phone !== (user?.phone || "") ||
    profile.language !== (user?.language || "en") ||
    profile.theme !== (user?.theme || "system");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile({ ...profile, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!hasChanges) {
      setIsEditing(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await api.updateProfile(profile);
      setUser(response.user);
      // Apply language change immediately
      if (profile.language && profile.language !== i18n.language) {
        i18n.changeLanguage(profile.language);
      }
      setIsEditing(false);
      toast("Success", "Profile updated successfully", "success");
    } catch (err) {
      setError(err.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("profileImage", file);

    setUploading(true);
    setError("");

    try {
      const response = await api.updateProfileImage(formData);
      setUser(response.user);
      setProfile(response.user);
      toast("Success", "Profile image updated successfully", "success");
    } catch (err) {
      setError(err.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  if (!user) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Profile</h1>
      </div>

      {/* Profile Header Card */}
      <div className="bg-white dark:bg-gray-800 rounded-xl p-8 mb-8 shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex flex-col md:flex-row items-center gap-8">
          {/* Avatar Upload */}
          <div className="relative group">
            <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-700 border-4 border-white dark:border-gray-800 shadow-md">
              {profile.profileImage ? (
                <img
                  src={profile.profileImage}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <span className="text-4xl text-dark-bg/20 dark:text-light-bg/20 font-bold">
                    {profile.firstName?.[0]}
                    {profile.lastName?.[0]}
                  </span>
                </div>
              )}
              {uploading && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-full">
                  <LoadingSpinner className="w-6 h-6 text-white" />
                </div>
              )}
            </div>
            <label className="absolute bottom-0 right-0 p-2 bg-dark-bg dark:bg-light-bg text-light-bg dark:text-dark-bg rounded-full shadow-lg cursor-pointer hover:scale-110 transition-transform">
              <Camera size={18} />
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading}
              />
            </label>
          </div>

          <div className="text-center md:text-left">
            <h2 className="text-2xl font-bold dark:text-white">
              {profile.firstName} {profile.lastName}
            </h2>
            <p className="text-gray-500 flex items-center justify-center md:justify-start gap-2 mt-1">
              <Mail size={16} /> {profile.email}
            </p>
            <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-2">
              <span className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-xs font-medium uppercase tracking-wider">
                {user?.role}
              </span>
              <span className="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-xs font-medium">
                {user?.isEmailVerified ? "Verified" : "Unverified"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 p-4 rounded-lg mb-4">
          {error}
        </div>
      )}


      <div className="bg-white dark:bg-gray-800 rounded-lg p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                First Name
              </label>
              <input
                type="text"
                name="firstName"
                value={profile.firstName || ""}
                onChange={handleChange}
                disabled={!isEditing}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Last Name
              </label>
              <input
                type="text"
                name="lastName"
                value={profile.lastName || ""}
                onChange={handleChange}
                disabled={!isEditing}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 disabled:opacity-50"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              name="email"
              value={profile.email || ""}
              disabled
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 opacity-50 cursor-not-allowed"
            />
            <p className="text-sm text-gray-500 mt-1">
              Email cannot be changed
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Phone</label>
            <input
              type="tel"
              name="phone"
              value={profile.phone || ""}
              onChange={handleChange}
              disabled={!isEditing}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 disabled:opacity-50"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Language</label>
              <select
                name="language"
                value={profile.language || "en"}
                onChange={handleChange}
                disabled={!isEditing}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 disabled:opacity-50"
              >
                <option value="en">English</option>
                <option value="ta">Tamil</option>
                <option value="hi">Hindi</option>
                <option value="te">Telugu</option>
                <option value="ml">Malayalam</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Theme</label>
              <select
                name="theme"
                value={profile.theme || "system"}
                onChange={handleChange}
                disabled={!isEditing}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 disabled:opacity-50"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="system">System</option>
              </select>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            {!isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="bg-dark-bg dark:bg-light-bg text-light-bg dark:text-dark-bg px-6 py-2 rounded-lg font-medium hover:opacity-90"
              >
                Edit Profile
              </button>
            ) : (
              <>
                <button
                  type="submit"
                  disabled={loading || !hasChanges}
                  className="bg-dark-bg dark:bg-light-bg text-light-bg dark:text-dark-bg px-6 py-2 rounded-lg font-medium hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Saving..." : "Save Changes"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setProfile(user);
                  }}
                  className="bg-gray-200 dark:bg-gray-700 px-6 py-2 rounded-lg font-medium hover:bg-gray-300 dark:hover:bg-gray-600"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
