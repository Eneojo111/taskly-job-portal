
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bookmark,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Globe2,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  X,
} from "lucide-react";

const jobs = [
  {
    id: 1,
    title: "Frontend Developer",
    company: "TechNova Solutions",
    location: "Remote",
    type: "Full-time",
    category: "Technology",
    salary: "₦250k - ₦400k",
    posted: "2 days ago",
    initials: "TN",
    color: "blue",
    featured: true,
  },
  {
    id: 2,
    title: "Product Designer",
    company: "Creative Studio",
    location: "Lagos, Nigeria",
    type: "Full-time",
    category: "Design",
    salary: "₦200k - ₦350k",
    posted: "1 day ago",
    initials: "CS",
    color: "purple",
    featured: true,
  },
  {
    id: 3,
    title: "Digital Marketing Specialist",
    company: "GrowthHub Africa",
    location: "Abuja, Nigeria",
    type: "Contract",
    category: "Marketing",
    salary: "₦150k - ₦250k",
    posted: "3 days ago",
    initials: "GH",
    color: "green",
    featured: false,
  },
  {
    id: 4,
    title: "Backend Developer",
    company: "CloudBase Technologies",
    location: "Remote",
    type: "Full-time",
    category: "Technology",
    salary: "₦300k - ₦500k",
    posted: "4 days ago",
    initials: "CB",
    color: "orange",
    featured: true,
  },
  {
    id: 5,
    title: "Human Resources Officer",
    company: "PeopleFirst Group",
    location: "Lagos, Nigeria",
    type: "Full-time",
    category: "Human Resources",
    salary: "₦180k - ₦280k",
    posted: "5 days ago",
    initials: "PF",
    color: "pink",
    featured: false,
  },
  {
    id: 6,
    title: "Financial Analyst",
    company: "Summit Finance",
    location: "Port Harcourt, Nigeria",
    type: "Full-time",
    category: "Finance",
    salary: "₦220k - ₦350k",
    posted: "6 days ago",
    initials: "SF",
    color: "teal",
    featured: false,
  },
];

const categories = [
  { name: "Technology", count: "120+ jobs", icon: "code" },
  { name: "Design", count: "85+ jobs", icon: "palette" },
  { name: "Marketing", count: "95+ jobs", icon: "megaphone" },
  { name: "Finance", count: "60+ jobs", icon: "wallet" },
  { name: "Human Resources", count: "45+ jobs", icon: "users" },
  { name: "Customer Service", count: "70+ jobs", icon: "headset" },
];

const categoryIcons = {
  code: "⌘",
  palette: "✦",
  megaphone: "◈",
  wallet: "₦",
  users: "♧",
  headset: "◎",
};

function Logo() {
  return (
    <a href="#home" className="brand-logo" aria-label="Taskly home">
      <span className="brand-mark">
        <BriefcaseBusiness size={22} strokeWidth={2.4} />
      </span>
      <span>
        taskly<span className="brand-dot">.</span>
      </span>
    </a>
  );
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="container nav-container">
        <Logo />

        <nav className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
          <a href="#home" onClick={closeMenu}>Home</a>

          <Link to="/jobs" onClick={closeMenu}>
            Find Jobs
          </Link>

          <a href="#categories" onClick={closeMenu}>Categories</a>
          <a href="#employers" onClick={closeMenu}>For Employers</a>

          <div className="mobile-nav-actions">
            <Link
              to="/login"
              className="mobile-login"
              onClick={closeMenu}
            >
              Sign in
            </Link>

            <Link
              to="/register"
              className="button button-primary"
              onClick={closeMenu}
            >
              Get Started <ArrowRight size={16} />
            </Link>
          </div>
        </nav>

        <div className="nav-actions">
          <Link to="/login" className="login-link">
            Sign in
          </Link>

          <Link
            to="/register"
            className="button button-primary nav-cta"
          >
            Get Started <ArrowRight size={16} />
          </Link>
        </div>

        <button
          className="menu-toggle"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </header>
  );
}

function Hero({ onSearch }) {
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch(keyword, location);
  };

  return (
    <section className="hero-section" id="home">
      <div className="hero-decoration hero-decoration-one" />
      <div className="hero-decoration hero-decoration-two" />

      <div className="container hero-container">
        <div className="hero-content">
          <div className="hero-label">
            <Sparkles size={15} />
            <span>Discover opportunities that move you forward</span>
          </div>

          <h1>
            Find work that
            <br />
            <span>works for you.</span>
          </h1>

          <p className="hero-description">
            Your next opportunity is closer than you think.
            Explore thousands of opportunities, connect with
            great companies and take the next step in your career.
          </p>

          <form className="search-panel" onSubmit={handleSubmit}>
            <div className="search-field">
              <Search size={20} />
              <div className="search-input-wrap">
                <label htmlFor="job-keyword">What are you looking for?</label>
                <input
                  id="job-keyword"
                  type="search"
                  placeholder="Job title or company"
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                />
              </div>
            </div>

            <div className="search-divider" />

            <div className="search-field location-field">
              <MapPin size={20} />
              <div className="search-input-wrap">
                <label htmlFor="job-location">Where?</label>
                <input
                  id="job-location"
                  type="text"
                  placeholder="City or remote"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                />
              </div>
            </div>

            <button className="button button-primary search-button" type="submit">
              Search Jobs <ArrowRight size={17} />
            </button>
          </form>

          <div className="popular-searches">
            <span>Popular:</span>
            <button onClick={() => { setKeyword("Developer"); onSearch("Developer", ""); }}>Developer</button>
            <button onClick={() => { setKeyword("Designer"); onSearch("Designer", ""); }}>Designer</button>
            <button onClick={() => { setKeyword("Marketing"); onSearch("Marketing", ""); }}>Marketing</button>
            <button onClick={() => { setKeyword("Remote"); onSearch("Remote", ""); }}>Remote</button>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-glow" />
          <div className="visual-card visual-main-card">
            <div className="visual-card-top">
              <span className="visual-card-label">Career opportunities</span>
              <span className="live-indicator"><span /> Live</span>
            </div>

            <div className="visual-illustration">
              <div className="illustration-orbit orbit-one" />
              <div className="illustration-orbit orbit-two" />
              <div className="illustration-person">
                <div className="person-head" />
                <div className="person-body" />
                <div className="person-arm" />
              </div>
              <div className="illustration-star star-one">✦</div>
              <div className="illustration-star star-two">✧</div>
              <div className="illustration-star star-three">✦</div>
            </div>

            <div className="visual-card-bottom">
              <div>
                <strong>Your next chapter</strong>
                <span>Starts with one opportunity.</span>
              </div>
              <span className="visual-arrow"><ArrowRight size={19} /></span>
            </div>
          </div>

          <div className="floating-card floating-jobs">
            <span className="floating-icon"><BriefcaseBusiness size={19} /></span>
            <div>
              <strong>1,200+</strong>
              <span>Active opportunities</span>
            </div>
          </div>

          <div className="floating-card floating-match">
            <span className="match-check"><CheckCircle2 size={19} /></span>
            <div>
              <strong>Great match!</strong>
              <span>Find your next role</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container hero-bottom">
        <span>Helping people find meaningful work</span>
        <div className="hero-trust">
          <span><ShieldCheck size={16} /> Simple job discovery</span>
          <span><Globe2 size={16} /> Opportunities everywhere</span>
        </div>
      </div>
    </section>
  );
}

function CategorySection({ onCategorySelect }) {
  return (
    <section className="section category-section" id="categories">
      <div className="container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">EXPLORE BY INTEREST</span>
            <h2>Find your place in the world of work.</h2>
            <p>Explore opportunities across popular career categories.</p>
          </div>
          <Link to="/jobs" className="text-link">
            Explore all jobs <ArrowRight size={17} />
          </Link>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <button
              className="category-card"
              key={category.name}
              onClick={() => onCategorySelect(category.name)}
            >
              <span className="category-icon">
                {categoryIcons[category.icon]}
              </span>
              <span className="category-info">
                <strong>{category.name}</strong>
                <small>{category.count}</small>
              </span>
              <ArrowRight className="category-arrow" size={18} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function JobCard({ job, saved, onToggleSave }) {
  return (
    <article className="job-card">
      <div className="job-card-top">
        <div className={`company-logo logo-${job.color}`}>
          {job.initials}
        </div>
        <button
          className={`bookmark-button ${saved ? "is-saved" : ""}`}
          onClick={() => onToggleSave(job.id)}
          aria-label={saved ? "Remove saved job" : "Save job"}
          title={saved ? "Remove saved job" : "Save job"}
        >
          <Bookmark size={19} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>

      {job.featured && <span className="featured-label">Featured</span>}

      <h3>{job.title}</h3>
      <p className="job-company">{job.company}</p>

      <div className="job-meta">
        <span><MapPin size={15} /> {job.location}</span>
        <span><Clock3 size={15} /> {job.type}</span>
      </div>

      <div className="job-card-footer">
        <div>
          <strong>{job.salary}</strong>
          <small>{job.posted}</small>
        </div>
        <a href="#employers" className="job-arrow" aria-label={`View ${job.title}`}>
          <ArrowRight size={19} />
        </a>
      </div>
    </article>
  );
}

function FeaturedJobs({ search, location, category }) {
  const [savedJobs, setSavedJobs] = useState([]);

  const filteredJobs = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const normalizedLocation = location.trim().toLowerCase();

    return jobs.filter((job) => {
      const matchesSearch =
        !normalizedSearch ||
        job.title.toLowerCase().includes(normalizedSearch) ||
        job.company.toLowerCase().includes(normalizedSearch) ||
        job.category.toLowerCase().includes(normalizedSearch) ||
        job.location.toLowerCase().includes(normalizedSearch);

      const matchesLocation =
        !normalizedLocation ||
        job.location.toLowerCase().includes(normalizedLocation);

      const matchesCategory =
        !category || job.category === category;

      return matchesSearch && matchesLocation && matchesCategory;
    });
  }, [search, location, category]);

  const toggleSave = (id) => {
    setSavedJobs((current) =>
      current.includes(id)
        ? current.filter((jobId) => jobId !== id)
        : [...current, id]
    );
  };

  const hasFilter = search || location || category;

  return (
    <section className="section jobs-section" id="jobs">
      <div className="container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">OPPORTUNITIES FOR YOU</span>
            <h2>{hasFilter ? "Your search results." : "Featured opportunities."}</h2>
            <p>
              {hasFilter
                ? `${filteredJobs.length} matching opportunities found in our sample listings.`
                : "Explore selected opportunities from companies looking for great talent."}
            </p>
          </div>
          <a href="#home" className="text-link">
            Search jobs <ArrowRight size={17} />
          </a>
        </div>

        {hasFilter && (
          <div className="active-filters">
            {search && <span>Keyword: {search}</span>}
            {location && <span>Location: {location}</span>}
            {category && <span>Category: {category}</span>}
            <button
              onClick={() => window.dispatchEvent(new CustomEvent("taskly-clear-search"))}
            >
              Clear filters <X size={14} />
            </button>
          </div>
        )}

        {filteredJobs.length > 0 ? (
          <div className="jobs-grid">
            {filteredJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                saved={savedJobs.includes(job.id)}
                onToggleSave={toggleSave}
              />
            ))}
          </div>
        ) : (
          <div className="empty-jobs">
            <Search size={34} />
            <h3>No matching jobs found</h3>
            <p>Try another keyword, location or category.</p>
          </div>
        )}

        <div className="jobs-bottom">
          <Link to="/jobs" className="button button-outline">
            Explore more opportunities <ArrowRight size={17} />
          </Link>
          <p><Bookmark size={15} /> {savedJobs.length} jobs saved in this session</p>
        </div>
      </div>
    </section>
  );
}

function EmployerSection() {
  return (
    <section className="employer-section" id="employers">
      <div className="container employer-container">
        <div className="employer-content">
          <span className="eyebrow eyebrow-light">FOR EMPLOYERS</span>
          <h2>Great teams start with the right people.</h2>
          <p>
            Connect with skilled candidates, publish opportunities
            and manage your recruitment process from one place.
          </p>
          <a href="#home" className="button button-white">
            Discover employer tools <ArrowRight size={17} />
          </a>
          <div className="employer-benefits">
            <span><CheckCircle2 size={17} /> Manage job listings</span>
            <span><CheckCircle2 size={17} /> Track applications</span>
            <span><CheckCircle2 size={17} /> Organize interviews</span>
          </div>
        </div>

        <div className="employer-visual">
          <div className="recruitment-card">
            <div className="recruitment-heading">
              <div>
                <small>Recruitment overview</small>
                <strong>Hiring dashboard</strong>
              </div>
              <span className="recruitment-icon"><TrendingUp size={20} /></span>
            </div>
            <div className="recruitment-stats">
              <div><strong>24</strong><span>Applications</span></div>
              <div><strong>08</strong><span>Shortlisted</span></div>
              <div><strong>05</strong><span>Interviews</span></div>
            </div>
            <div className="recruitment-progress">
              <div className="progress-heading">
                <span>Application activity</span>
                <strong>This month</strong>
              </div>
              <div className="progress-bars">
                {[35, 55, 45, 75, 60, 90, 68].map((height, index) => (
                  <span key={index} style={{ height: `${height}%` }} />
                ))}
              </div>
              <div className="progress-days">
                <span>Mon</span><span>Tue</span><span>Wed</span>
                <span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StatsSection() {
  const stats = [
    { value: "1,200+", label: "Job opportunities", icon: BriefcaseBusiness },
    { value: "500+", label: "Companies", icon: Building2 },
    { value: "8,000+", label: "Career explorers", icon: Users },
    { value: "30+", label: "Career categories", icon: Globe2 },
  ];

  return (
    <section className="stats-section">
      <div className="container stats-grid">
        {stats.map(({ value, label, icon: Icon }) => (
          <div className="stat-item" key={label}>
            <span className="stat-icon"><Icon size={21} /></span>
            <div><strong>{value}</strong><span>{label}</span></div>
          </div>
        ))}
      </div>
      <p className="stats-disclaimer">
        Illustrative figures for the frontend preview. Live platform statistics will come from the backend.
      </p>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <Logo />
          <p>
            Making career discovery simpler and helping people
            connect with meaningful opportunities.
          </p>
        </div>

        <div className="footer-column">
          <strong>For job seekers</strong>
          <Link to="/jobs">Explore jobs</Link>
          <a href="#categories">Browse categories</a>
          <a href="#jobs">Career opportunities</a>
        </div>

        <div className="footer-column">
          <strong>For employers</strong>
          <a href="#employers">Recruitment tools</a>
          <a href="#employers">Find candidates</a>
          <a href="#employers">Manage hiring</a>
        </div>

        <div className="footer-column">
          <strong>Taskly</strong>
          <a href="#home">About us</a>
          <a href="#home">Contact</a>
          <a href="#home">Privacy policy</a>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Taskly. All rights reserved.</span>
        <span>Built for better career connections.</span>
      </div>
    </footer>
  );
}

export default function App() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");

  const handleSearch = (keyword, selectedLocation) => {
    setSearch(keyword);
    setLocation(selectedLocation);
    setCategory("");
    document.getElementById("jobs")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleCategorySelect = (selectedCategory) => {
    setCategory(selectedCategory);
    setSearch("");
    setLocation("");
    document.getElementById("jobs")?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    const clearSearch = () => {
      setSearch("");
      setLocation("");
      setCategory("");
    };

    window.addEventListener("taskly-clear-search", clearSearch);

    return () => {
      window.removeEventListener("taskly-clear-search", clearSearch);
    };
  }, []);

  return (
    <>
      <Navbar />
      <main>
        <Hero onSearch={handleSearch} />
        <CategorySection onCategorySelect={handleCategorySelect} />
        <FeaturedJobs
          search={search}
          location={location}
          category={category}
        />
        <EmployerSection />
        <StatsSection />
      </main>
      <Footer />
    </>
  );
}
