import { useEffect, useState } from "react";
import {
  Building2,
  Globe,
  Mail,
  MapPin,
  Phone,
  BriefcaseBusiness,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

import {
  getMyCompany,
  updateMyCompany,
} from "../services/companyService";

import "./companyProfile.css";

const initialForm = {
  name: "",
  description: "",
  industry: "",
  website: "",
  email: "",
  phone: "",
  location: "",
};

const CompanyProfile = () => {
  const [form, setForm] = useState(initialForm);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCompany = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyCompany();
      const companyData =
        response.company ||
        response.data?.company ||
        response.data;

      if (!companyData) {
        throw new Error("Company information could not be retrieved.");
      }

      setCompany(companyData);

      setForm({
        name: companyData.name || "",
        description: companyData.description || "",
        industry: companyData.industry || "",
        website: companyData.website || "",
        email: companyData.email || "",
        phone: companyData.phone || "",
        location: companyData.location || "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load your company profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompany();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const companyData = {
      name: form.name.trim(),
      description: form.description.trim(),
      industry: form.industry.trim(),
      website: form.website.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      location: form.location.trim(),
    };

    if (
      !companyData.name ||
      !companyData.description ||
      !companyData.industry ||
      !companyData.email ||
      !companyData.location
    ) {
      setError("Please complete all required fields.");
      return;
    }

    try {
      setSaving(true);

      const response = await updateMyCompany(companyData);

      const updatedCompany =
        response.company ||
        response.data?.company ||
        response.data;

      if (updatedCompany) {
        setCompany(updatedCompany);

        setForm({
          name: updatedCompany.name || companyData.name,
          description:
            updatedCompany.description || companyData.description,
          industry: updatedCompany.industry || companyData.industry,
          website: updatedCompany.website || "",
          email: updatedCompany.email || companyData.email,
          phone: updatedCompany.phone || "",
          location: updatedCompany.location || companyData.location,
        });
      } else {
        await loadCompany();
      }

      setSuccess(
        response.message || "Company profile updated successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update your company profile."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="company-profile-loading">
        <RefreshCw className="company-profile-spinner" size={25} />
        <p>Loading company profile...</p>
      </div>
    );
  }

  if (!company && error) {
    return (
      <div className="company-profile-page">
        <div className="company-profile-alert error">
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>

        <button
          type="button"
          className="company-profile-retry"
          onClick={loadCompany}
        >
          <RefreshCw size={17} />
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="company-profile-page">
      <div className="company-profile-header">
        <div>
          <span className="company-profile-eyebrow">
            EMPLOYER WORKSPACE
          </span>

          <h1>Company Profile</h1>

          <p>
            Manage your company's information and how it appears to
            job seekers.
          </p>
        </div>

        <div className="company-profile-header-icon">
          <Building2 size={30} />
        </div>
      </div>

      {error && (
        <div className="company-profile-alert error">
          <AlertCircle size={19} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="company-profile-alert success">
          <CheckCircle size={19} />
          <span>{success}</span>
        </div>
      )}

      <div className="company-profile-layout">
        <aside className="company-profile-sidebar">
          <div className="company-profile-card">
            <div className="company-profile-logo">
              {company?.logo ? (
                <img src={company.logo} alt={`${company.name} logo`} />
              ) : (
                <Building2 size={38} />
              )}
            </div>

            <h2>{company?.name || "Your Company"}</h2>

            <p>{company?.industry || "Industry not specified"}</p>

            <div className="company-profile-divider" />

            <div className="company-profile-detail">
              <MapPin size={17} />
              <span>{company?.location || "Location not provided"}</span>
            </div>

            <div className="company-profile-detail">
              <Mail size={17} />
              <span>{company?.email || "Email not provided"}</span>
            </div>

            <div className="company-profile-detail">
              <Globe size={17} />
              <span>
                {company?.website ? (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Visit website
                  </a>
                ) : (
                  "Website not provided"
                )}
              </span>
            </div>

            <div className="company-profile-verification">
              <span
                className={
                  company?.isVerified
                    ? "verification-dot verified"
                    : "verification-dot"
                }
              />
              {company?.isVerified
                ? "Verified company"
                : "Not yet verified"}
            </div>
          </div>

          <div className="company-profile-tip">
            <BriefcaseBusiness size={21} />

            <h3>Build your company presence</h3>

            <p>
              Keep your company information accurate so job seekers
              can learn more about your organisation.
            </p>
          </div>
        </aside>

        <section className="company-profile-form-card">
          <div className="company-profile-form-heading">
            <div>
              <h2>Company information</h2>
              <p>Update the details associated with your company.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="company-profile-form-grid">
              <div className="company-profile-field">
                <label htmlFor="company-name">
                  Company name <span>*</span>
                </label>

                <div className="company-profile-input-wrap">
                  <Building2 size={18} />

                  <input
                    id="company-name"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter company name"
                    maxLength={150}
                    required
                  />
                </div>
              </div>

              <div className="company-profile-field">
                <label htmlFor="company-industry">
                  Industry <span>*</span>
                </label>

                <div className="company-profile-input-wrap">
                  <BriefcaseBusiness size={18} />

                  <input
                    id="company-industry"
                    type="text"
                    name="industry"
                    value={form.industry}
                    onChange={handleChange}
                    placeholder="e.g. Technology"
                    required
                  />
                </div>
              </div>

              <div className="company-profile-field">
                <label htmlFor="company-email">
                  Company email <span>*</span>
                </label>

                <div className="company-profile-input-wrap">
                  <Mail size={18} />

                  <input
                    id="company-email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="company@example.com"
                    required
                  />
                </div>
              </div>

              <div className="company-profile-field">
                <label htmlFor="company-phone">Phone number</label>

                <div className="company-profile-input-wrap">
                  <Phone size={18} />

                  <input
                    id="company-phone"
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                  />
                </div>
              </div>

              <div className="company-profile-field">
                <label htmlFor="company-website">Website</label>

                <div className="company-profile-input-wrap">
                  <Globe size={18} />

                  <input
                    id="company-website"
                    type="url"
                    name="website"
                    value={form.website}
                    onChange={handleChange}
                    placeholder="https://www.example.com"
                  />
                </div>
              </div>

              <div className="company-profile-field">
                <label htmlFor="company-location">
                  Location <span>*</span>
                </label>

                <div className="company-profile-input-wrap">
                  <MapPin size={18} />

                  <input
                    id="company-location"
                    type="text"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="City, Country"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="company-profile-field company-profile-description">
              <label htmlFor="company-description">
                Company description <span>*</span>
              </label>

              <textarea
                id="company-description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Tell job seekers about your company, what it does, and what makes it a great place to work..."
                rows={7}
                maxLength={2000}
                required
              />

              <span className="company-profile-character-count">
                {form.description.length}/2000 characters
              </span>
            </div>

            <div className="company-profile-form-footer">
              <p>Fields marked with * are required.</p>

              <button type="submit" disabled={saving}>
                {saving ? (
                  <>
                    <RefreshCw
                      size={17}
                      className="company-profile-spinner"
                    />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    Save changes
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};

export default CompanyProfile;