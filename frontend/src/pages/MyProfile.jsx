
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  getMyProfile,
  updateMyProfile,
} from "../services/userService";
import "./MyProfile.css";

const emptyProfile = {
  name: "",
  email: "",
  phone: "",
  headline: "",
  bio: "",
  location: "",
  skills: [],
  experience: "",
};

const MyProfile = () => {
  const { user } = useAuth();

  const [profile, setProfile] = useState(emptyProfile);
  const [skillsInput, setSkillsInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getMyProfile();
        const userData = response.user || response.data?.user || response.data;

        if (!userData) {
          throw new Error("Unable to retrieve your profile.");
        }

        if (!isMounted) return;

        const loadedProfile = {
          name: userData.name || "",
          email: userData.email || "",
          phone: userData.phone || "",
          headline: userData.headline || "",
          bio: userData.bio || "",
          location: userData.location || "",
          skills: Array.isArray(userData.skills)
            ? userData.skills
            : [],
          experience: userData.experience ?? "",
        };

        setProfile(loadedProfile);
        setSkillsInput(loadedProfile.skills.join(", "));
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load your profile. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((current) => ({
      ...current,
      [name]: value,
    }));

    setSuccess("");
  };

  const handleEdit = () => {
    setEditing(true);
    setError("");
    setSuccess("");
  };

  const handleCancel = () => {
    setEditing(false);
    setError("");
    setSuccess("");

    // Reload the saved profile to discard unsaved changes.
    const loadSavedProfile = async () => {
      try {
        const response = await getMyProfile();
        const userData =
          response.user || response.data?.user || response.data;

        if (!userData) return;

        const savedProfile = {
          name: userData.name || "",
          email: userData.email || "",
          phone: userData.phone || "",
          headline: userData.headline || "",
          bio: userData.bio || "",
          location: userData.location || "",
          skills: Array.isArray(userData.skills)
            ? userData.skills
            : [],
          experience: userData.experience ?? "",
        };

        setProfile(savedProfile);
        setSkillsInput(savedProfile.skills.join(", "));
      } catch {
        setError("Unable to reload your saved profile.");
      }
    };

    loadSavedProfile();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!profile.name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    const skills = skillsInput
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    const profileData = {
      name: profile.name.trim(),
      phone: profile.phone.trim(),
      headline: profile.headline.trim(),
      bio: profile.bio.trim(),
      location: profile.location.trim(),
      skills,
      experience: profile.experience,
    };

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await updateMyProfile(profileData);
      const updatedUser =
        response.user || response.data?.user || response.data;

      setProfile((current) => ({
        ...current,
        ...profileData,
        ...(updatedUser || {}),
        skills: Array.isArray(updatedUser?.skills)
          ? updatedUser.skills
          : skills,
      }));

      setSkillsInput(
        Array.isArray(updatedUser?.skills)
          ? updatedUser.skills.join(", ")
          : skills.join(", ")
      );

      setSuccess(
        response.message || "Your profile has been updated successfully."
      );

      setEditing(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const getInitials = (name = "") => {
    return (
      name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("") || "T"
    );
  };

  if (loading) {
    return (
      <div className="my-profile-loading">
        <div className="my-profile-spinner" />
        <p>Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className="my-profile-page">
      <div className="my-profile-heading">
        <div>
          <span className="my-profile-eyebrow">
            YOUR ACCOUNT
          </span>
          <h2>My Profile</h2>
          <p>
            Manage your personal information and professional details.
          </p>
        </div>

        {!editing && (
          <button
            type="button"
            className="my-profile-edit-button"
            onClick={handleEdit}
          >
            Edit profile
          </button>
        )}
      </div>

      {error && (
        <div className="my-profile-alert my-profile-alert-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="my-profile-alert my-profile-alert-success" role="status">
          {success}
        </div>
      )}

      <section className="my-profile-card">
        <div className="my-profile-banner" />

        <div className="my-profile-identity">
          <div className="my-profile-avatar">
            {profile.name ? getInitials(profile.name) : getInitials(user?.name)}
          </div>

          <div className="my-profile-identity-details">
            <h3>{profile.name || "Taskly Member"}</h3>
            <p>{profile.headline || "Add your professional headline"}</p>
            <span>{profile.location || "Location not provided"}</span>
          </div>
        </div>

        <div className="my-profile-divider" />

        <form onSubmit={handleSubmit}>
          <div className="my-profile-form-heading">
            <div>
              <h3>Personal information</h3>
              <p>
                Keep your information accurate and up to date.
              </p>
            </div>

            {editing && (
              <span className="my-profile-editing-label">
                Editing
              </span>
            )}
          </div>

          <div className="my-profile-form-grid">
            <div className="my-profile-field">
              <label htmlFor="profile-name">Full name</label>
              <input
                id="profile-name"
                type="text"
                name="name"
                value={profile.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                disabled={!editing}
                required
              />
            </div>

            <div className="my-profile-field">
              <label htmlFor="profile-email">Email address</label>
              <input
                id="profile-email"
                type="email"
                value={profile.email}
                disabled
              />
              <small>Email address cannot be changed here.</small>
            </div>

            <div className="my-profile-field">
              <label htmlFor="profile-phone">Phone number</label>
              <input
                id="profile-phone"
                type="tel"
                name="phone"
                value={profile.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                disabled={!editing}
              />
            </div>

            <div className="my-profile-field">
              <label htmlFor="profile-location">Location</label>
              <input
                id="profile-location"
                type="text"
                name="location"
                value={profile.location}
                onChange={handleChange}
                placeholder="e.g. Abuja, Nigeria"
                disabled={!editing}
              />
            </div>

            <div className="my-profile-field my-profile-field-full">
              <label htmlFor="profile-headline">
                Professional headline
              </label>
              <input
                id="profile-headline"
                type="text"
                name="headline"
                value={profile.headline}
                onChange={handleChange}
                placeholder="e.g. Frontend Developer | React Developer"
                disabled={!editing}
              />
            </div>

            <div className="my-profile-field my-profile-field-full">
              <label htmlFor="profile-bio">About me</label>
              <textarea
                id="profile-bio"
                name="bio"
                value={profile.bio}
                onChange={handleChange}
                placeholder="Write a short professional biography..."
                rows={5}
                disabled={!editing}
              />
              <small>
                Introduce yourself and describe your professional interests.
              </small>
            </div>

            <div className="my-profile-field my-profile-field-full">
              <label htmlFor="profile-skills">
                Professional skills
              </label>
              <input
                id="profile-skills"
                type="text"
                value={skillsInput}
                onChange={(event) => {
                  setSkillsInput(event.target.value);
                  setSuccess("");
                }}
                placeholder="e.g. React, JavaScript, Node.js"
                disabled={!editing}
              />
              <small>
                Separate each skill with a comma.
              </small>

              {profile.skills.length > 0 && !editing && (
                <div className="my-profile-skills-list">
                  {profile.skills.map((skill, index) => (
                    <span key={`${skill}-${index}`}>
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="my-profile-field">
              <label htmlFor="profile-experience">
                Years of experience
              </label>
              <input
                id="profile-experience"
                type="text"
                name="experience"
                value={profile.experience}
                onChange={handleChange}
                placeholder="e.g. 2 years"
                disabled={!editing}
              />
            </div>
          </div>

          {editing && (
            <div className="my-profile-form-actions">
              <button
                type="button"
                className="my-profile-cancel-button"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="my-profile-save-button"
                disabled={saving}
              >
                {saving ? "Saving changes..." : "Save changes"}
              </button>
            </div>
          )}
        </form>
      </section>
    </div>
  );
};

export default MyProfile;
