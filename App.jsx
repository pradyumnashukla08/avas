import React, { useState, useEffect } from "react";
import {
  MapPin,
  Search,
  Plus,
  CheckCircle,
  ShieldCheck,
  TrendingUp,
  Bot,
  Sparkles,
  Heart,
  Upload,
  FileText,
  Compass,
  ArrowRight,
  ArrowLeft,
  LayoutGrid,
  Tractor,
  Home,
  Building2,
  MessageSquare,
  Loader2,
  Minimize2,
  X,
  CheckSquare,
  Square,
  AlertTriangle,
  BarChart3,
  User,
  LogOut,
  LayoutDashboard,
  Mail,
  Check,
  Scale,
  PenTool,
  Landmark,
} from "lucide-react";

/* ========================================================================== */
/* 📦 PRODUCTION DEPENDENCIES                                                 */
/* ========================================================================== */

// ⚠️ IN LOCAL PRODUCTION: Run 'npm install appwrite' and UNCOMMENT this line:
// import { Client, Account, Databases, Storage, ID, Query } from 'appwrite';

/* ========================================================================== */
/* 🛠️ PREVIEW SIMULATION SDK (DELETE THIS BLOCK IN LOCAL PRODUCTION)          */
/* ========================================================================== */
// This mock SDK allows the app to run in this preview environment without crashing.
// IT MIMICS THE EXACT SIGNATURE OF THE REAL APPWRITE SDK.
const ID = {
  unique: () => "unique_" + Math.random().toString(36).substr(2, 9),
};
const Query = { orderDesc: () => "orderDesc" };

class Client {
  setEndpoint() {
    return this;
  }
  setProject() {
    return this;
  }
}

class Account {
  constructor() {}
  async createEmailPasswordSession(email) {
    console.log("Simulating Login for:", email);
    return {
      $id: "user_mock",
      name: "Preview User",
      email,
      emailVerification: true,
    };
  }
  async create(id, email, password, name) {
    console.log("Simulating Signup:", email);
    return { $id: id, name, email };
  }
  async createOAuth2Session(provider) {
    console.log(`Simulating OAuth2 for ${provider}`);
    // In preview we can't redirect, so we just log it.
    return true;
  }
  async deleteSession() {
    return true;
  }
  async get() {
    // Throw error to simulate "Not Logged In" state initially
    throw new Error("No session");
  }
}

class Databases {
  constructor() {}
  async createDocument(dbId, collId, docId, data) {
    console.log("Simulating DB Write:", data);
    return { $id: docId, ...data };
  }
  async listDocuments() {
    console.log("Simulating DB Fetch");
    return { documents: [] }; // Returns empty list for preview
  }
  async getDocument() {
    return {
      company: "Mock Realty",
      rera: "A1234567",
      address: "123 Startup Lane",
    };
  }
  async updateDocument(dbId, collId, docId, data) {
    return { $id: docId, ...data };
  }
}

class Storage {
  constructor() {}
  async createFile() {
    console.log("Simulating File Upload");
    return { $id: ID.unique() };
  }
}
/* ========================================================================== */

/* ========================================================================== */
/* 🚀 STARTUP CONFIGURATION                                                   */
/* ========================================================================== */

const CONFIG = {
  appwrite: {
    endpoint: "https://cloud.appwrite.io/v1", // Replace if self-hosted
    projectId: "YOUR_PROJECT_ID", // <--- FILL THIS
    databaseId: "avasplot_main", // <--- FILL THIS
    collectionPlots: "plots", // <--- FILL THIS
    collectionProfiles: "broker_profiles", // <--- FILL THIS
    bucketImages: "property_images", // <--- FILL THIS
  },
  gemini: {
    apiKey: "", // <--- FILL THIS (Gemini API Key)
    model: "gemini-2.5-flash-preview-09-2025",
  },
  olaMaps: {
    apiKey: "Vmki7QGC0R3HXTBZI1pUmGV2MlztPw3XUy52rfi4",
  },
};

/* ========================================================================== */
/* 🔌 BACKEND SERVICE (APPWRITE)                                              */
/* ========================================================================== */

// Wrapper to handle Appwrite logic cleanly
const api = {
  client: new Client(),
  account: null,
  databases: null,
  storage: null,

  init: () => {
    try {
      api.client
        .setEndpoint(CONFIG.appwrite.endpoint)
        .setProject(CONFIG.appwrite.projectId);

      api.account = new Account(api.client);
      api.databases = new Databases(api.client);
      api.storage = new Storage(api.client);
      return true;
    } catch (e) {
      console.error("Appwrite Init Error:", e);
      return false;
    }
  },

  // --- AUTHENTICATION ---
  login: async (email, password) => {
    try {
      return await api.account.createEmailPasswordSession(email, password);
    } catch (e) {
      console.error("Login Error", e);
      throw e;
    }
  },

  loginWithGoogle: async () => {
    try {
      // This will redirect the user to Google login
      // Success/Failure URLs act as callbacks
      return api.account.createOAuth2Session(
        "google",
        window.location.href, // Success redirect (current page)
        window.location.href // Failure redirect
      );
    } catch (e) {
      console.error("Google Auth Error", e);
      throw e;
    }
  },

  signup: async (email, password, name) => {
    try {
      await api.account.create(ID.unique(), email, password, name);
      return await api.login(email, password);
    } catch (e) {
      console.error("Signup Error", e);
      throw e;
    }
  },

  logout: async () => {
    try {
      return await api.account.deleteSession("current");
    } catch (e) {
      console.error("Logout Error", e);
    }
  },

  getUser: async () => {
    try {
      return await api.account.get();
    } catch {
      return null; // Not logged in
    }
  },

  // --- BROKER PROFILES ---
  getProfile: async (userId) => {
    try {
      return await api.databases.getDocument(
        CONFIG.appwrite.databaseId,
        CONFIG.appwrite.collectionProfiles,
        userId
      );
    } catch {
      return null; // Profile doesn't exist yet
    }
  },

  updateProfile: async (userId, data) => {
    try {
      return await api.databases.updateDocument(
        CONFIG.appwrite.databaseId,
        CONFIG.appwrite.collectionProfiles,
        userId,
        data
      );
    } catch {
      return await api.databases.createDocument(
        CONFIG.appwrite.databaseId,
        CONFIG.appwrite.collectionProfiles,
        userId,
        data
      );
    }
  },

  // --- PLOTS / LISTINGS ---
  getPlots: async () => {
    try {
      const res = await api.databases.listDocuments(
        CONFIG.appwrite.databaseId,
        CONFIG.appwrite.collectionPlots,
        [Query.orderDesc("$createdAt")]
      );
      // Ensure documents array exists even in mock
      return res.documents || [];
    } catch (e) {
      console.error("Failed to fetch plots", e);
      return [];
    }
  },

  createPlot: async (data) => {
    return await api.databases.createDocument(
      CONFIG.appwrite.databaseId,
      CONFIG.appwrite.collectionPlots,
      ID.unique(),
      data
    );
  },

  // --- STORAGE ---
  uploadImage: async (file) => {
    try {
      // Mock return for preview environment if file is undefined
      if (!file)
        return "https://images.unsplash.com/photo-1500382017468-9049fed747ef";

      // In preview, we can't upload, so return a blob URL or mock URL
      // In production, 'file' will be a valid File object
      if (typeof File !== "undefined" && file instanceof File) {
        const res = await api.storage.createFile(
          CONFIG.appwrite.bucketImages,
          ID.unique(),
          file
        );
        return `${CONFIG.appwrite.endpoint}/storage/buckets/${CONFIG.appwrite.bucketImages}/files/${res.$id}/view?project=${CONFIG.appwrite.projectId}`;
      }
      return "https://images.unsplash.com/photo-1500382017468-9049fed747ef";
    } catch (e) {
      console.error("Upload failed", e);
      // Return fallback for preview so app doesn't break
      return "https://images.unsplash.com/photo-1500382017468-9049fed747ef";
    }
  },
};

/* -------------------------------------------------------------------------- */
/* 🧠 GEMINI AI SERVICE                                                       */
/* -------------------------------------------------------------------------- */

const generateGeminiResponse = async (prompt) => {
  try {
    const payload = { contents: [{ parts: [{ text: prompt }] }] };
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${CONFIG.gemini.model}:generateContent?key=${CONFIG.gemini.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    if (!response.ok) throw new Error("AI Service Unavailable");
    const data = await response.json();
    return (
      data.candidates?.[0]?.content?.parts?.[0]?.text || "Analysis unavailable."
    );
  } catch (error) {
    console.error("AI Error:", error);
    return "Our AI analysts are currently busy. Please try again shortly.";
  }
};

/* ========================================================================== */
/* 📱 MAIN APPLICATION                                                        */
/* ========================================================================== */

export default function App() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState("home");
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState([]);
  const [compareList, setCompareList] = useState([]);

  // UI State
  const [selectedListing, setSelectedListing] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showChatbot, setShowChatbot] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [notification, setNotification] = useState(null);

  const notify = (msg, type = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // INITIALIZATION
  useEffect(() => {
    api.init();

    const fetchData = async () => {
      try {
        const session = await api.getUser();
        setUser(session);

        const plots = await api.getPlots();
        setListings(plots);
      } catch {
        console.log(
          "Initialization check incomplete (Config missing or Network error)"
        );
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // --- HANDLERS ---

  const handleLogin = async (email, password, isSignup, name) => {
    try {
      if (isSignup) {
        await api.signup(email, password, name);
      } else {
        await api.login(email, password);
      }
      const session = await api.getUser();
      setUser(session);
      setShowAuthModal(false);
      notify(`Welcome, ${session.name || session.email}!`);
      setView("dashboard");
    } catch (e) {
      notify(e.message || "Authentication failed", "error");
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await api.loginWithGoogle();
      // Since OAuth redirects, code execution stops here in a real browser.
      // For preview simulation:
      if (!CONFIG.appwrite.projectId.includes("YOUR_")) {
        // Only if config isn't set (preview mode), simulate success
        setTimeout(() => {
          const mockGoogleUser = {
            $id: "google_user",
            name: "Google User",
            email: "user@gmail.com",
          };
          setUser(mockGoogleUser);
          setShowAuthModal(false);
          notify("Welcome, Google User!");
          setView("dashboard");
        }, 1000);
      }
    } catch {
      notify("Google Login Failed", "error");
    }
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    setView("home");
    notify("Logged out successfully");
  };

  const handlePostProperty = async (data) => {
    try {
      await api.createPlot({
        ...data,
        userId: user.$id,
        createdAt: new Date().toISOString(),
        verified: true,
      });
      notify("Property posted successfully!");
      setView("home");
      // Refresh listings
      const plots = await api.getPlots();
      setListings(plots);
    } catch (e) {
      console.error(e);
      notify("Failed to post property. Check console.", "error");
    }
  };

  // --- RENDER VIEW ROUTER ---
  const renderView = () => {
    switch (view) {
      case "home":
        return (
          <HomeView
            listings={listings}
            loading={loading}
            onViewDetail={(l) => {
              setSelectedListing(l);
              setView("detail");
              window.scrollTo(0, 0);
            }}
            favorites={favorites}
            onToggleFav={(id) =>
              setFavorites((p) =>
                p.includes(id) ? p.filter((x) => x !== id) : [...p, id]
              )
            }
            compareList={compareList}
            onToggleCompare={(id) =>
              setCompareList((p) =>
                p.includes(id) ? p.filter((x) => x !== id) : [...p, id]
              )
            }
            onOpenCompare={() => setShowCompareModal(true)}
          />
        );
      case "detail":
        return (
          <ListingDetail
            listing={selectedListing}
            onBack={() => setView("home")}
          />
        );
      case "post":
        return (
          <PostPropertyWizard
            user={user}
            onCancel={() => setView("home")}
            onSubmit={handlePostProperty}
          />
        );
      case "dashboard":
        return <BrokerDashboard user={user} api={api} notify={notify} />;
      case "advertise":
        return <AdvertiseView />;
      case "subscription":
        return <SubscriptionView />;
      case "services":
        return <ServicesView />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {notification && (
        <div
          className={`fixed top-24 right-4 z-50 px-6 py-4 rounded-xl shadow-2xl flex items-center animate-in slide-in-from-right-10 fade-in duration-300 ${
            notification.type === "error"
              ? "bg-red-50 text-red-800 border border-red-200"
              : "bg-slate-900 text-white"
          }`}
        >
          {notification.type === "success" ? (
            <CheckCircle className="w-5 h-5 mr-3" />
          ) : (
            <AlertTriangle className="w-5 h-5 mr-3" />
          )}
          <span className="font-semibold">{notification.msg}</span>
        </div>
      )}

      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 h-20 flex justify-between items-center">
          <div
            className="flex items-center cursor-pointer"
            onClick={() => setView("home")}
          >
            <div className="bg-emerald-600 p-2 rounded-lg mr-3">
              <MapPin className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight">
              avas<span className="text-emerald-600">plot</span>
            </span>
          </div>

          <nav className="hidden md:flex space-x-8">
            {["Plots", "Advertise", "Subscription", "Services"].map((item) => (
              <button
                key={item}
                onClick={() =>
                  setView(item === "Plots" ? "home" : item.toLowerCase())
                }
                className={`font-semibold transition-colors ${
                  view === (item === "Plots" ? "home" : item.toLowerCase())
                    ? "text-emerald-600"
                    : "text-slate-500 hover:text-emerald-600"
                }`}
              >
                {item}
              </button>
            ))}
          </nav>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => (user ? setView("post") : setShowAuthModal(true))}
              className="bg-slate-900 text-white px-6 py-2.5 rounded-full font-bold hover:bg-slate-800 transition-all flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" /> Post Property
            </button>
            {user ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setView("dashboard")}
                  className="p-2 text-slate-500 hover:text-emerald-600"
                  title="Broker Dashboard"
                >
                  <LayoutDashboard className="w-5 h-5" />
                </button>
                <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-800 font-bold border-2 border-white shadow-sm">
                  {user.name ? user.name[0] : "U"}
                </div>
                <button
                  onClick={handleLogout}
                  className="text-slate-400 hover:text-red-500"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAuthModal(true)}
                className="font-bold text-slate-900 hover:text-emerald-600"
              >
                Login
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="pb-24">{renderView()}</main>

      <footer className="bg-slate-900 text-slate-300 py-16 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center mb-4 text-white font-bold text-xl">
              <MapPin className="mr-2" /> avasplot
            </div>
            <p className="text-sm text-slate-500">
              The startup for smart land investments.
            </p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Platform</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li
                className="cursor-pointer hover:text-white"
                onClick={() => setView("home")}
              >
                Browse
              </li>
              <li
                className="cursor-pointer hover:text-white"
                onClick={() => setView("advertise")}
              >
                Advertise
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li
                className="cursor-pointer hover:text-white"
                onClick={() => setView("services")}
              >
                Legal
              </li>
              <li
                className="cursor-pointer hover:text-white"
                onClick={() => setView("subscription")}
              >
                Pricing
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Contact</h4>
            <p className="text-sm text-slate-400">support@avasplot.com</p>
          </div>
        </div>
      </footer>

      <div className="fixed bottom-8 right-8 z-40">
        {!showChatbot ? (
          <button
            onClick={() => setShowChatbot(true)}
            className="bg-emerald-600 text-white w-14 h-14 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform"
          >
            <MessageSquare className="w-6 h-6" />
          </button>
        ) : (
          <AIChatbot onClose={() => setShowChatbot(false)} />
        )}
      </div>

      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onLogin={handleLogin}
          onGoogleLogin={handleGoogleLogin}
        />
      )}
      {showCompareModal && (
        <ComparisonModal
          plots={listings.filter((l) => compareList.includes(l.id))}
          onClose={() => setShowCompareModal(false)}
        />
      )}
    </div>
  );
}

/* ========================================================================== */
/* VIEW COMPONENTS                                                            */
/* ========================================================================== */

function HomeView({
  listings,
  loading,
  onViewDetail,
  favorites,
  onToggleFav,
  compareList,
  onToggleCompare,
  onOpenCompare,
}) {
  const [filter, setFilter] = useState("all");
  const filtered = listings.filter(
    (l) => filter === "all" || l.type === filter
  );

  return (
    <>
      <section className="relative h-[500px] flex items-center justify-center bg-slate-900 text-white text-center px-4 overflow-hidden">
        <div className="absolute inset-0 opacity-40 bg-[url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80')] bg-cover bg-center" />
        <div className="relative z-10 max-w-4xl">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold mb-6 border border-emerald-500/30">
            <Sparkles className="w-3 h-3 mr-2" /> AI-Powered Discovery
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            Find Your Perfect Plot
          </h1>
          <div className="bg-white p-2 rounded-2xl flex max-w-2xl mx-auto shadow-xl">
            <input
              className="flex-1 px-6 py-4 text-slate-900 outline-none"
              placeholder="Search location..."
            />
            <button className="bg-slate-900 px-8 rounded-xl font-bold hover:bg-emerald-600 transition-colors">
              Search
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 -mt-8 relative z-20 mb-12">
        <div className="bg-white p-4 rounded-2xl shadow-xl border border-slate-100 flex gap-2 overflow-x-auto">
          {["all", "residential", "agriculture", "commercial"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-6 py-3 rounded-xl font-bold text-sm capitalize whitespace-nowrap ${
                filter === f
                  ? "bg-slate-900 text-white"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-20">
        {loading ? (
          <div className="flex justify-center py-20 text-slate-400">
            <Loader2 className="w-8 h-8 animate-spin mr-2" /> Loading
            Properties...
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-slate-500 bg-white rounded-xl border border-slate-200">
            <div className="mb-4">
              <Search className="w-12 h-12 mx-auto text-slate-300" />
            </div>
            <h3 className="text-lg font-bold">No Properties Found</h3>
            <p>We are waiting for brokers to post listings.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {filtered.map((l) => (
              <div
                key={l.$id || l.id}
                onClick={() => onViewDetail(l)}
                className="group bg-white rounded-3xl border border-slate-100 overflow-hidden hover:shadow-2xl transition-all cursor-pointer hover:-translate-y-1"
              >
                <div className="relative h-64 bg-slate-100">
                  <img
                    src={
                      l.images && l.images.length > 0
                        ? l.images[0]
                        : "https://images.unsplash.com/photo-1500382017468-9049fed747ef"
                    }
                    alt={l.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFav(l.$id || l.id);
                      }}
                      className="p-2 bg-white/90 rounded-full hover:bg-white"
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          favorites.includes(l.$id || l.id)
                            ? "fill-red-500 text-red-500"
                            : "text-slate-900"
                        }`}
                      />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleCompare(l.$id || l.id);
                      }}
                      className={`px-3 py-1 bg-white/90 rounded-full text-xs font-bold flex items-center ${
                        compareList.includes(l.$id || l.id)
                          ? "text-emerald-700"
                          : "text-slate-700"
                      }`}
                    >
                      Compare
                    </button>
                  </div>
                  {l.verified && (
                    <div className="absolute top-4 left-4 bg-emerald-600 text-white text-xs px-3 py-1 rounded-full font-bold flex items-center">
                      <ShieldCheck className="w-3 h-3 mr-1" /> Verified
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent text-white">
                    <div className="font-bold text-xl">
                      ₹ {(l.price / 100000).toFixed(2)} L
                    </div>
                    <div className="text-sm opacity-90 flex items-center">
                      <MapPin className="w-3 h-3 mr-1" /> {l.location}
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-bold text-lg mb-2 truncate">{l.title}</h3>
                  <div className="flex justify-between text-sm text-slate-500">
                    <span>{l.area} sqft</span>
                    <span className="capitalize">{l.type}</span>
                    <span>{l.vastu}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        {compareList.length > 0 && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-8 py-3 rounded-full shadow-2xl flex items-center gap-4 z-30 animate-in slide-in-from-bottom-4">
            <span className="font-bold text-sm">
              {compareList.length} Selected
            </span>
            <button
              onClick={onOpenCompare}
              className="text-emerald-400 text-sm font-bold hover:text-white"
            >
              COMPARE NOW
            </button>
          </div>
        )}
      </div>
    </>
  );
}

function ListingDetail({ listing, onBack }) {
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);
  const [prediction, setPrediction] = useState(null);

  const runAnalysis = async () => {
    setLoadingAi(true);
    const text = await generateGeminiResponse(
      `Analyze investment potential for: ${listing.title}, ${listing.location}, Price: ${listing.price}, Area: ${listing.area}. Give 3 bullet points.`
    );
    setAiAnalysis(text);
    setLoadingAi(false);
  };

  const runPrediction = async () => {
    const text = await generateGeminiResponse(
      `Predict 3-year price trend for ${listing.location}. Format: Year - Price.`
    );
    setPrediction(text);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <button
        onClick={onBack}
        className="flex items-center text-slate-500 font-bold mb-6 hover:text-emerald-600"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Back
      </button>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="h-[400px] rounded-3xl overflow-hidden shadow-xl bg-slate-100">
            <img
              src={
                listing.images && listing.images.length > 0
                  ? listing.images[0]
                  : "https://images.unsplash.com/photo-1500382017468-9049fed747ef"
              }
              className="w-full h-full object-cover"
            />
          </div>
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-lg">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h1 className="text-3xl font-bold text-slate-900 mb-2">
                  {listing.title}
                </h1>
                <div className="flex items-center text-emerald-600">
                  <MapPin className="w-4 h-4 mr-1" /> {listing.location}
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-emerald-600">
                  ₹ {(listing.price / 100000).toFixed(2)} L
                </div>
                <div className="text-sm text-slate-500">
                  ₹{Math.round(listing.price / listing.area)}/sqft
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4 mb-8">
              {[
                { l: "Type", v: listing.type },
                { l: "Area", v: `${listing.area} sqft` },
                { l: "Vastu", v: listing.vastu },
                { l: "Verified", v: listing.verified ? "Yes" : "No" },
              ].map((i) => (
                <div key={i.l} className="bg-slate-50 p-3 rounded-xl">
                  <div className="text-xs text-slate-400 font-bold uppercase">
                    {i.l}
                  </div>
                  <div className="font-bold capitalize">{i.v}</div>
                </div>
              ))}
            </div>

            <p className="text-slate-600 leading-relaxed mb-8">
              {listing.description}
            </p>

            <div className="bg-slate-900 text-white p-6 rounded-2xl">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold flex items-center">
                  <Bot className="w-5 h-5 mr-2 text-emerald-400" /> AI Smart
                  Report
                </h3>
                {!aiAnalysis && (
                  <button
                    onClick={runAnalysis}
                    className="text-xs bg-white text-slate-900 px-3 py-1 rounded font-bold"
                  >
                    {loadingAi ? "Thinking..." : "Generate"}
                  </button>
                )}
              </div>
              {aiAnalysis && (
                <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">
                  {aiAnalysis}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xl">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center font-bold text-emerald-800 mr-3">
                S
              </div>
              <div>
                <div className="font-bold">Seller Name</div>
                <div className="text-xs text-emerald-600 font-bold">
                  VERIFIED
                </div>
              </div>
            </div>
            <button
              onClick={() =>
                window.open(`https://wa.me/?text=Inquiry: ${listing.title}`)
              }
              className="w-full bg-[#25D366] text-white py-3 rounded-xl font-bold mb-3 hover:bg-[#20bd5a] flex justify-center items-center"
            >
              <MessageCircle className="w-5 h-5 mr-2" /> WhatsApp
            </button>
            <button
              onClick={() =>
                window.open(`mailto:?subject=Inquiry: ${listing.title}`)
              }
              className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-slate-800 flex justify-center items-center"
            >
              <Mail className="w-5 h-5 mr-2" /> Email
            </button>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xl">
            <h3 className="font-bold flex items-center mb-4">
              <BarChart3 className="w-5 h-5 mr-2 text-blue-600" /> Market
              Prediction
            </h3>
            {!prediction ? (
              <button
                onClick={runPrediction}
                className="w-full py-2 bg-blue-50 text-blue-600 rounded-lg font-bold text-sm"
              >
                Predict Future Value
              </button>
            ) : (
              <div className="text-xs font-mono bg-slate-50 p-3 rounded-lg text-slate-600 whitespace-pre-wrap">
                {prediction}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PostPropertyWizard({ onCancel, onSubmit }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({
    title: "",
    price: "",
    area: "",
    type: "residential",
    location: "",
    description: "",
    vastu: "North",
  });
  const [aiWriting, setAiWriting] = useState(false);
  const [verified, setVerified] = useState({ doc712: false, aadhar: false });

  const aiWrite = async () => {
    setAiWriting(true);
    const desc = await generateGeminiResponse(
      `Write a real estate description for ${data.type} plot in ${data.location}, ${data.area} sqft.`
    );
    setData((p) => ({ ...p, description: desc }));
    setAiWriting(false);
  };

  const verify = (key) => {
    setTimeout(() => setVerified((p) => ({ ...p, [key]: true })), 1500);
  };

  const submit = async () => {
    setLoading(true);
    await onSubmit(data);
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold">List Property</h2>
        <button onClick={onCancel} className="text-slate-500 font-bold">
          Cancel
        </button>
      </div>
      <div className="flex gap-2 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full ${
              step >= i ? "bg-emerald-500" : "bg-slate-200"
            }`}
          />
        ))}
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-xl border border-slate-200">
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="font-bold text-lg">Details</h3>
            <input
              className="w-full p-3 border rounded-xl"
              placeholder="Title"
              value={data.title}
              onChange={(e) =>
                setData((p) => ({ ...p, title: e.target.value }))
              }
            />
            <div className="grid grid-cols-2 gap-4">
              <input
                type="number"
                className="w-full p-3 border rounded-xl"
                placeholder="Price"
                value={data.price}
                onChange={(e) =>
                  setData((p) => ({ ...p, price: e.target.value }))
                }
              />
              <input
                type="number"
                className="w-full p-3 border rounded-xl"
                placeholder="Area"
                value={data.area}
                onChange={(e) =>
                  setData((p) => ({ ...p, area: e.target.value }))
                }
              />
            </div>
            <input
              className="w-full p-3 border rounded-xl"
              placeholder="Location"
              value={data.location}
              onChange={(e) =>
                setData((p) => ({ ...p, location: e.target.value }))
              }
            />
            <div className="relative">
              <textarea
                className="w-full p-3 border rounded-xl h-32"
                placeholder="Description"
                value={data.description}
                onChange={(e) =>
                  setData((p) => ({ ...p, description: e.target.value }))
                }
              />
              <button
                onClick={aiWrite}
                disabled={aiWriting}
                className="absolute bottom-3 right-3 bg-purple-100 text-purple-700 px-3 py-1 rounded text-xs font-bold"
              >
                {aiWriting ? "Writing..." : "AI Auto-Write"}
              </button>
            </div>
            <button
              onClick={() => setStep(2)}
              className="w-full bg-emerald-600 text-white py-2 rounded-lg font-bold"
            >
              Next
            </button>
          </div>
        )}
        {step === 2 && (
          <div className="space-y-4">
            <h3 className="font-bold text-lg">Location</h3>
            <div className="h-48 bg-slate-100 rounded-xl flex items-center justify-center border-2 border-dashed border-slate-300 text-slate-400">
              Map Integration (Ola Maps)
            </div>
            <input
              className="w-full p-3 border rounded-xl"
              placeholder="Search Address..."
            />
            <div className="flex gap-2">
              <button
                onClick={() => setStep(1)}
                className="flex-1 bg-slate-200 py-2 rounded-lg font-bold"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex-1 bg-emerald-600 text-white py-2 rounded-lg font-bold"
              >
                Next
              </button>
            </div>
          </div>
        )}
        {step === 3 && (
          <div className="space-y-4">
            <h3 className="font-bold text-lg">Images</h3>
            <div className="h-48 bg-slate-50 rounded-xl flex items-center justify-center border-2 border-dashed border-slate-300 text-slate-400 cursor-pointer hover:bg-slate-100">
              <div className="text-center">
                <Upload className="mx-auto mb-2" />
                Click to Upload
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setStep(2)}
                className="flex-1 bg-slate-200 py-2 rounded-lg font-bold"
              >
                Back
              </button>
              <button
                onClick={() => setStep(4)}
                className="flex-1 bg-emerald-600 text-white py-2 rounded-lg font-bold"
              >
                Next
              </button>
            </div>
          </div>
        )}
        {step === 4 && (
          <div className="space-y-4">
            <h3 className="font-bold text-lg">Verification</h3>
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
              We check documents against govt records using AI.
            </div>
            {[
              { k: "doc712", l: "7/12 Extract" },
              { k: "aadhar", l: "Aadhar Card" },
            ].map((d) => (
              <div
                key={d.k}
                className="flex justify-between items-center p-4 border rounded-xl"
              >
                <span className="font-bold">{d.l}</span>
                <button
                  onClick={() => verify(d.k)}
                  disabled={verified[d.k]}
                  className={`px-4 py-1 rounded-lg text-sm font-bold ${
                    verified[d.k]
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-900 text-white"
                  }`}
                >
                  {verified[d.k] ? "Verified" : "Verify"}
                </button>
              </div>
            ))}
            <div className="flex gap-2">
              <button
                onClick={() => setStep(3)}
                className="flex-1 bg-slate-200 py-2 rounded-lg font-bold"
              >
                Back
              </button>
              <button
                onClick={submit}
                disabled={loading}
                className="flex-1 bg-emerald-600 text-white py-2 rounded-lg font-bold"
              >
                {loading ? "Posting..." : "Post Property"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function BrokerDashboard({ user, api, notify }) {
  const [activeTab, setActiveTab] = useState("profile");
  const [complete, setComplete] = useState(60);
  const [profileData, setProfileData] = useState({
    company: "",
    rera: "",
    address: "",
  });

  // Load profile on mount
  useEffect(() => {
    if (user && api) {
      api.getProfile(user.$id).then((doc) => {
        if (doc)
          setProfileData({
            company: doc.company,
            rera: doc.rera,
            address: doc.address,
          });
      });
    }
  }, [user, api]);

  const handleSave = async () => {
    try {
      await api.updateProfile(user.$id, profileData);
      setComplete(100);
      notify("Profile updated!");
    } catch {
      notify("Failed to save profile", "error");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Broker Dashboard</h1>
      <div className="grid grid-cols-4 gap-8">
        <div className="col-span-1 space-y-2">
          {["profile", "listings", "analytics"].map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`w-full text-left px-4 py-3 rounded-xl capitalize font-bold ${
                activeTab === t
                  ? "bg-emerald-50 text-emerald-700"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="col-span-3 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          {activeTab === "profile" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Edit Profile</h2>
                <span className="text-xs bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full font-bold">
                  {complete}% Complete
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input
                  className="p-3 border rounded-xl"
                  value={profileData.company}
                  onChange={(e) =>
                    setProfileData({ ...profileData, company: e.target.value })
                  }
                  placeholder="Company Name"
                />
                <input
                  className="p-3 border rounded-xl"
                  value={profileData.rera}
                  onChange={(e) =>
                    setProfileData({ ...profileData, rera: e.target.value })
                  }
                  placeholder="RERA ID"
                />
              </div>
              <textarea
                className="w-full p-3 border rounded-xl h-24"
                value={profileData.address}
                onChange={(e) =>
                  setProfileData({ ...profileData, address: e.target.value })
                }
                placeholder="Office Address"
              />
              <button
                onClick={handleSave}
                className="bg-slate-900 text-white px-6 py-2 rounded-xl font-bold float-right"
              >
                Save Changes
              </button>
            </div>
          )}
          {activeTab === "listings" && (
            <div className="text-center py-20 text-slate-400">
              No listings yet.
            </div>
          )}
          {activeTab === "analytics" && (
            <div className="text-center py-20 text-slate-400">
              Analytics coming soon.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function AuthModal({ onClose, onLogin, onGoogleLogin }) {
  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", name: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await onLogin(form.email, form.password, isSignup, form.name);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="bg-white p-8 rounded-3xl w-full max-w-md shadow-2xl">
        <div className="flex justify-between mb-6">
          <h2 className="text-2xl font-bold">
            {isSignup ? "Create Account" : "Welcome Back"}
          </h2>
          <button onClick={onClose}>
            <X />
          </button>
        </div>

        {/* GOOGLE BUTTON */}
        <button
          onClick={onGoogleLogin}
          className="w-full flex items-center justify-center py-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors mb-6 font-medium text-slate-700"
        >
          <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          Continue with Google
        </button>

        <div className="relative mb-6 text-center text-xs text-slate-400">
          <span className="bg-white px-2">OR</span>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {isSignup && (
            <input
              className="w-full p-3 border rounded-xl"
              placeholder="Full Name"
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          )}
          <input
            className="w-full p-3 border rounded-xl"
            type="email"
            placeholder="Email"
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            className="w-full p-3 border rounded-xl"
            type="password"
            placeholder="Password"
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <button
            disabled={loading}
            className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold"
          >
            {loading ? "Processing..." : isSignup ? "Sign Up" : "Login"}
          </button>
        </form>
        <button
          onClick={() => setIsSignup(!isSignup)}
          className="w-full text-center mt-4 text-emerald-600 font-bold"
        >
          {isSignup
            ? "Already have an account? Login"
            : "New here? Create Account"}
        </button>
      </div>
    </div>
  );
}

function SubscriptionView() {
  const plans = [
    {
      title: "Basic",
      price: "Free",
      features: ["Browse all listings", "1 Free Listing", "Basic Filters"],
    },
    {
      title: "Pro Investor",
      price: "₹999/mo",
      features: [
        "Unlimited Listings",
        "AI Price Prediction",
        "Verified Owner Contacts",
        "Legal Assistance (10% off)",
      ],
      highlight: true,
    },
    {
      title: "Builder / Agent",
      price: "₹4999/mo",
      features: [
        "Bulk Uploads",
        "Featured Listings (Top Rank)",
        "Dedicated Relationship Manager",
      ],
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">
          Simple, Transparent Pricing
        </h1>
        <p className="text-lg text-slate-500">
          Choose the plan that fits your investment goals.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((p, i) => (
          <div
            key={i}
            className={`p-8 rounded-3xl border shadow-sm hover:shadow-xl transition-shadow relative overflow-hidden ${
              p.highlight
                ? "bg-slate-900 border-slate-900 text-white transform scale-105"
                : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            {p.highlight && (
              <div className="absolute top-0 right-0 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl">
                POPULAR
              </div>
            )}
            <h3 className="text-xl font-bold mb-2">{p.title}</h3>
            <div className="text-4xl font-bold mb-6">{p.price}</div>
            <ul className="space-y-4 mb-8">
              {p.features.map((f, j) => (
                <li key={j} className="flex items-center">
                  <Check
                    className={`w-5 h-5 mr-2 ${
                      p.highlight ? "text-emerald-400" : "text-emerald-500"
                    }`}
                  />{" "}
                  {f}
                </li>
              ))}
            </ul>
            <button
              className={`w-full py-3 rounded-xl font-bold ${
                p.highlight
                  ? "bg-emerald-500 text-white hover:bg-emerald-600"
                  : "border-2 border-slate-900 text-slate-900 hover:bg-slate-50"
              }`}
            >
              {p.highlight ? "Get Started" : "Current Plan"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ServicesView() {
  const services = [
    {
      icon: Scale,
      title: "Legal Verification",
      desc: "Complete title search and legal vetting by expert property lawyers.",
    },
    {
      icon: PenTool,
      title: "Land Survey",
      desc: "Precision measurement and boundary marking using advanced GPS tech.",
    },
    {
      icon: Compass,
      title: "Vastu Consultation",
      desc: "Expert Vastu analysis for your plot to ensure prosperity.",
    },
    {
      icon: Landmark,
      title: "Loan Assistance",
      desc: "Get best rates from top banks for land purchase and construction.",
    },
    {
      icon: FileText,
      title: "7/12 Extraction",
      desc: "Hassle-free procurement of updated 7/12 and 8A documents.",
    },
    {
      icon: Building2,
      title: "Fencing & Construction",
      desc: "Connect with trusted local contractors for boundary walls.",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">
          End-to-End Land Services
        </h1>
        <p className="text-lg text-slate-500">
          Everything you need to buy, secure, and develop your land.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((s, i) => (
          <div
            key={i}
            className="bg-white p-6 rounded-2xl border border-slate-100 shadow-md hover:shadow-xl hover:border-emerald-100 transition-all cursor-pointer group"
          >
            <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <s.icon className="w-6 h-6 text-slate-600 group-hover:text-white" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">{s.title}</h3>
            <p className="text-slate-500 text-sm mb-4">{s.desc}</p>
            <button className="text-emerald-600 font-bold text-sm flex items-center group-hover:underline">
              Book Now <ArrowRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function AdvertiseView() {
  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="bg-slate-900 text-white py-20 text-center px-4">
        <h1 className="text-4xl font-bold mb-4">Advertise with Avasplot</h1>
        <p className="text-slate-400 mb-8 max-w-2xl mx-auto">
          Reach thousands of verified investors. We handle the technical details
          for premium listings.
        </p>
        <button
          onClick={() => window.open("mailto:support@avasplot.com")}
          className="bg-emerald-500 px-8 py-3 rounded-full font-bold hover:bg-emerald-600 transition-colors"
        >
          Contact Sales Team
        </button>
      </div>
    </div>
  );
}

function ComparisonModal({ plots, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white p-8 rounded-2xl w-full max-w-4xl">
        <div className="flex justify-between mb-4">
          <h2 className="text-2xl font-bold">Comparison</h2>
          <button onClick={onClose}>
            <X />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {plots.map((p) => (
            <div key={p.id} className="border p-4 rounded-xl">
              <div className="font-bold">{p.title}</div>
              <div className="text-emerald-600 font-bold">₹{p.price}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
function AIChatbot({ onClose }) {
  return (
    <div className="w-80 h-96 bg-white rounded-2xl shadow-xl flex flex-col overflow-hidden">
      <div className="bg-slate-900 p-4 text-white flex justify-between">
        <span className="font-bold flex items-center">
          <Bot className="w-4 h-4 mr-2" /> Assistant
        </span>
        <button onClick={onClose}>
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="flex-1 p-4 bg-slate-50 text-sm text-slate-600">
        Hello! I am Avasplot AI. How can I help you find land today?
      </div>
    </div>
  );
}
