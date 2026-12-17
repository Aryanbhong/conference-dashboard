
import { useEffect, useMemo, useState } from "react";
import "./theme.css";
import {
  LayoutDashboard,
  Users,
  FileText,
  CreditCard,
  Search,
  RefreshCw,
  Download,
  ExternalLink,
  Menu,
  X,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Eye,
  LockKeyhole,
  LogOut,
} from "lucide-react";

const API_URL = (import.meta.env.VITE_API_URL || "")
  .trim()
  .replace(/\/+$/, "");

const tabs = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "registrations", label: "Registrations", icon: Users },
  { id: "heroes", label: "Hero Submissions", icon: FileText },
  { id: "payments", label: "Payment Proofs", icon: CreditCard },
];

const endpoints = {
  registrations: "/api/registrations",
  heroes: "/api/hero-submissions",
  payments: "/api/proof-submissions",
};

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
}

function StatusBadge({ status }) {
  const value = (status || "unknown").toLowerCase();

  const variants = {
    approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    rejected: "bg-red-50 text-red-700 ring-red-200",
    unknown: "bg-soft text-body ring-line",
  };

  const Icon =
    value === "approved" || value === "paid"
      ? CheckCircle2
      : value === "pending"
        ? Clock3
        : AlertCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ${
        variants[value] || variants.unknown
      }`}
    >
      <Icon size={13} />
      {status || "Unknown"}
    </span>
  );
}

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted">
          {title}
        </span>

        <div className="rounded-xl bg-primary/10 p-3 text-primary">
          <Icon size={20} />
        </div>
      </div>

      <h2 className="mt-5 text-3xl font-bold tracking-tight text-heading">
        {value}
      </h2>

      <p className="mt-1 text-sm text-muted">
        {description}
      </p>
    </div>
  );
}

const ADMIN_CREDENTIALS = {
  email: "admin@icbd2027.com",
  password: "ICBD@2027Admin",
};

function LoginScreen({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (
      email.trim().toLowerCase() === ADMIN_CREDENTIALS.email &&
      password === ADMIN_CREDENTIALS.password
    ) {
      onLogin();
    } else {
      setError("Invalid email or password. Please try again.");
    }
  };

  return (
    <div className="login-shell flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
      <div className="login-glass w-full rounded-3xl border p-7 shadow-2xl sm:p-10 lg:p-12">
        <div className="mb-8 text-center">
          <h1 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Conference Data
          </h1>
          <p className="mt-2 text-sm text-white/75">
            ICBD 2027 · Admin Dashboard
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mx-auto w-full max-w-xl space-y-5">
          <div>
            <label htmlFor="admin-email" className="mb-2 block text-sm font-semibold text-white/90">
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Enter admin email"
              className="login-input w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-2 block text-sm font-semibold text-white/90">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter password"
              className="login-input w-full rounded-xl border px-4 py-3.5 text-sm outline-none transition"
            />
          </div>

          {error && (
            <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-300 bg-red-950/70 p-3 text-sm text-red-100">
              <AlertCircle size={17} className="shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit"
            className="login-submit flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold shadow-lg transition active:scale-[0.98]"
          >
            <LockKeyhole size={17} />
            Sign In
          </button>
        </form>

        <p className="mt-8 text-center text-xs text-white/60">
          International Research Conference 2027
        </p>
      </div>
    </div>
  );
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => sessionStorage.getItem("icbd_admin_authenticated") === "true"
  );

  const handleLogin = () => {
    sessionStorage.setItem("icbd_admin_authenticated", "true");
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    sessionStorage.removeItem("icbd_admin_authenticated");
    setIsAuthenticated(false);
    setActiveTab("overview");
  };

  const [activeTab, setActiveTab] = useState("overview");

  const [registrations, setRegistrations] = useState([]);
  const [heroes, setHeroes] = useState([]);
  const [payments, setPayments] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [mobileMenu, setMobileMenu] = useState(false);
  const [selectedProof, setSelectedProof] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Fetch API records
  const fetchRecords = async () => {
    setLoading(true);
    setError("");

    try {
      if (!API_URL) {
        throw new Error(
          "API URL is missing. Check your .env file and restart Vite."
        );
      }

      const fetchData = async (endpoint) => {
        const url = `${API_URL}${endpoint}`;
        const response = await fetch(url);

        const contentType =
          response.headers.get("content-type") || "";

        const responseText = await response.text();

        if (!response.ok) {
          throw new Error(
            `${endpoint} failed with status ${response.status}.`
          );
        }

        if (!contentType.includes("application/json")) {
          console.error(
            "Unexpected API response:",
            url,
            responseText
          );

          throw new Error(
            `${endpoint} returned HTML or another non-JSON response. Check your API URL.`
          );
        }

        let result;

        try {
          result = JSON.parse(responseText);
        } catch {
          throw new Error(`${endpoint} returned invalid JSON.`);
        }

        if (!result.success || !Array.isArray(result.data)) {
          throw new Error(
            `${endpoint} returned an unexpected data structure.`
          );
        }

        return result.data;
      };

      const [registrationData, heroData, paymentData] =
        await Promise.all([
          fetchData(endpoints.registrations),
          fetchData(endpoints.heroes),
          fetchData(endpoints.payments),
        ]);

      setRegistrations(registrationData);
      setHeroes(heroData);
      setPayments(paymentData);
      setLastUpdated(new Date());
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError(err.message || "Unable to fetch conference records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchRecords();
    }
  }, [isAuthenticated]);

  const allRecords = useMemo(
    () => [
      ...registrations.map((item) => ({
        ...item,
        recordType: "Registration",
      })),
      ...heroes.map((item) => ({
        ...item,
        recordType: "Hero Submission",
      })),
      ...payments.map((item) => ({
        ...item,
        recordType: "Payment Proof",
      })),
    ],
    [registrations, heroes, payments]
  );

  const pendingCount = allRecords.filter(
    (item) =>
      (item.status || "pending").toLowerCase() === "pending"
  ).length;

  const totalAmount = payments.reduce(
    (sum, item) => sum + (Number(item.amountPaid) || 0),
    0
  );

  // Search and filter
  const currentRecords = useMemo(() => {
    let records = [];

    if (activeTab === "registrations") records = registrations;
    if (activeTab === "heroes") records = heroes;
    if (activeTab === "payments") records = payments;

    const query = search.toLowerCase().trim();

    return records.filter((item) => {
      const searchable = [
        item.fullName,
        item.firstName,
        item.lastName,
        item.email,
        item.phone,
        item.category,
        item.organization,
        item.utrNumber,
        item.status,
        item.extraFields?.institution,
        item.extraFields?.department,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchable.includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (item.status || "pending").toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [
    activeTab,
    registrations,
    heroes,
    payments,
    search,
    statusFilter,
  ]);

  // CSV export
  const downloadCSV = () => {
    const records =
      activeTab === "registrations"
        ? registrations
        : activeTab === "heroes"
          ? heroes
          : activeTab === "payments"
            ? payments
            : allRecords;

    if (!records.length) return;

    const rows = records.map((item) => ({
      Name:
        item.fullName ||
        `${item.firstName || ""} ${item.lastName || ""}`.trim(),
      Email: item.email || "",
      Phone: item.phone || "",
      Category: item.category || "",
      Institution:
        item.extraFields?.institution || item.organization || "",
      Department: item.extraFields?.department || "",
      UTR: item.utrNumber || "",
      Amount: item.amountPaid ?? "",
      PaymentDate: item.paymentDate || "",
      Status: item.status || "",
      CreatedAt: item.createdAt || "",
    }));

    const headers = Object.keys(rows[0]);

    const csv = [
      headers.join(","),
      ...rows.map((row) =>
        headers
          .map(
            (header) =>
              `"${String(row[header] ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `icbd-${activeTab}-${Date.now()}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const getProofUrl = (item) => {
    if (!item.proofFilePath) return "";

    return `${API_URL}/${item.proofFilePath.replace(/^\//, "")}`;
  };

  const pageTitle =
    tabs.find((tab) => tab.id === activeTab)?.label || "Dashboard";

  // Table header
  const TableHeader = ({ children }) => (
    <th className="whitespace-nowrap border-b border-line bg-panel px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-muted">
      {children}
    </th>
  );

  // Table cell
  const TableCell = ({ children, secondary }) => (
    <td className="whitespace-nowrap border-b border-line px-5 py-4 text-sm text-body">
      {secondary ? (
        <div>
          <div className="font-semibold text-body">
            {children}
          </div>
          <div className="mt-1 text-xs text-muted">
            {secondary}
          </div>
        </div>
      ) : (
        children
      )}
    </td>
  );

  // Render record tables
  const renderTable = () => {
    if (activeTab === "registrations") {
      return (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] border-collapse text-left">
            <thead>
              <tr>
                <TableHeader>Participant</TableHeader>
                <TableHeader>Contact</TableHeader>
                <TableHeader>Category</TableHeader>
                <TableHeader>Institution</TableHeader>
                <TableHeader>Department</TableHeader>
                <TableHeader>Registered</TableHeader>
                <TableHeader>Status</TableHeader>
              </tr>
            </thead>

            <tbody>
              {currentRecords.map((item) => (
                <tr
                  key={item._id}
                  className="transition hover:bg-panel"
                >
                  <TableCell secondary={`ID: ${item._id?.slice(-8)}`}>
                    {item.fullName || "—"}
                  </TableCell>

                  <TableCell secondary={item.phone}>
                    {item.email}
                  </TableCell>

                  <TableCell>{item.category || "—"}</TableCell>

                  <TableCell>
                    {item.extraFields?.institution || "—"}
                  </TableCell>

                  <TableCell>
                    {item.extraFields?.department || "—"}
                  </TableCell>

                  <TableCell>{formatDate(item.createdAt)}</TableCell>

                  <TableCell>
                    <StatusBadge status={item.status} />
                  </TableCell>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (activeTab === "heroes") {
      return (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] border-collapse text-left">
            <thead>
              <tr>
                <TableHeader>Participant</TableHeader>
                <TableHeader>Email</TableHeader>
                <TableHeader>Phone</TableHeader>
                <TableHeader>Organization</TableHeader>
                <TableHeader>Category</TableHeader>
                <TableHeader>Submitted</TableHeader>
              </tr>
            </thead>

            <tbody>
              {currentRecords.map((item) => (
                <tr
                  key={item._id}
                  className="transition hover:bg-panel"
                >
                  <TableCell secondary={`ID: ${item._id?.slice(-8)}`}>
                    {item.firstName} {item.lastName}
                  </TableCell>

                  <TableCell>{item.email}</TableCell>
                  <TableCell>{item.phone}</TableCell>
                  <TableCell>{item.organization || "—"}</TableCell>
                  <TableCell>{item.category || "—"}</TableCell>
                  <TableCell>{formatDate(item.createdAt)}</TableCell>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (activeTab === "payments") {
      return (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] border-collapse text-left">
            <thead>
              <tr>
                <TableHeader>Participant</TableHeader>
                <TableHeader>Contact</TableHeader>
                <TableHeader>UTR Number</TableHeader>
                <TableHeader>Amount</TableHeader>
                <TableHeader>Payment Date</TableHeader>
                <TableHeader>Proof</TableHeader>
                <TableHeader>Status</TableHeader>
              </tr>
            </thead>

            <tbody>
              {currentRecords.map((item) => (
                <tr
                  key={item._id}
                  className="transition hover:bg-panel"
                >
                  <TableCell secondary={item.category}>
                    {item.fullName || "—"}
                  </TableCell>

                  <TableCell secondary={item.phone}>
                    {item.email}
                  </TableCell>

                  <TableCell>{item.utrNumber || "—"}</TableCell>

                  <TableCell>
                    <span className="font-bold text-body">
                      {formatCurrency(item.amountPaid)}
                    </span>
                  </TableCell>

                  <TableCell>{formatDate(item.paymentDate)}</TableCell>

                  <TableCell>
                    {item.proofFilePath ? (
                      <button
                        onClick={() => setSelectedProof(item)}
                        className="inline-flex items-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground active:scale-[0.98]"
                      >
                        <Eye size={14} />
                        View proof
                      </button>
                    ) : (
                      "—"
                    )}
                  </TableCell>

                  <TableCell>
                    <StatusBadge status={item.status} />
                  </TableCell>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    return null;
  };

  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-page text-body">
      {/* Mobile overlay */}
      {mobileMenu && (
        <div
          className="fixed inset-0 z-40 bg-overlay/50 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col bg-primary text-primary-foreground shadow-xl transition-transform duration-300 lg:translate-x-0 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex min-h-[132px] items-center justify-between border-b border-surface/15 px-5 py-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-bold tracking-wide text-primary-foreground">
              Conference Data
            </h2>
            <p className="mt-2 text-xs font-semibold tracking-wider text-lightsage">
              ICBD 2027 · ADMIN PANEL
            </p>
          </div>

          <button
            onClick={() => setMobileMenu(false)}
            className="rounded-lg p-2 text-lightsage hover:bg-surface/10 lg:hidden"
          >
            <X size={21} />
          </button>
        </div>

        <div className="px-6 pb-3 pt-8 text-[11px] font-bold tracking-[0.2em] text-lightsage/80">
          MAIN MENU
        </div>

        <nav className="flex-1 space-y-2 px-4">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => {
                setActiveTab(id);
                setSearch("");
                setStatusFilter("all");
                setMobileMenu(false);
              }}
              className={`group flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-left text-sm font-medium transition ${
                activeTab === id
                  ? "bg-sage text-primary shadow-lg shadow-black/10"
                  : "text-offwhite hover:bg-surface/10 hover:text-primary-foreground"
              }`}
            >
              <Icon size={19} />
              <span>{label}</span>

              {activeTab === id && (
                <span className="ml-auto h-2 w-2 rounded-full bg-primary" />
              )}
            </button>
          ))}
        </nav>

        <div className="m-4 rounded-xl border border-surface/10 bg-surface/5 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-primary-foreground">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Conference 2027
          </div>

          <p className="mt-2 text-xs text-lightsage">
            Beyond Digital
          </p>

          <p className="mt-3 text-[11px] text-lightsage/80">
            02 — 03 April 2027
          </p>
        </div>
      </aside>

      {/* Main */}
      <main className="min-h-screen lg:ml-[270px]">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex min-h-[88px] items-center justify-between border-b border-line bg-surface/95 px-4 shadow-sm backdrop-blur-md sm:px-7 lg:px-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg border border-line p-2 text-body hover:bg-soft lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div>
              <h1 className="text-xl font-bold text-primary sm:text-2xl">
                {pageTitle}
              </h1>

              <p className="mt-1 hidden text-xs text-muted sm:block">
                International Research Conference 2027
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden text-right sm:block">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                Last updated
              </p>

              <p className="mt-1 text-xs font-medium text-body">
                {lastUpdated
                  ? lastUpdated.toLocaleTimeString("en-IN")
                  : "Not updated"}
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-semibold text-body transition hover:bg-soft active:scale-[0.98] sm:px-4"
              title="Logout"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Logout</span>
            </button>

            <button
              onClick={fetchRecords}
              disabled={loading}
              title="Refresh data"
              className="flex items-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition active:scale-[0.98] hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </header>

        {/* Page content */}
        <section className="mx-auto min-h-[calc(100vh-150px)] max-w-[1600px] p-4 sm:p-7 lg:p-10">
          {error && (
            <div className="mb-6 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <AlertCircle size={20} className="shrink-0" />
                <span>{error}</span>
              </div>

              <button
                onClick={fetchRecords}
                className="font-bold underline"
              >
                Retry
              </button>
            </div>
          )}

          {loading && !lastUpdated ? (
            <div className="flex min-h-[55vh] flex-col items-center justify-center gap-4">
              <RefreshCw
                size={34}
                className="animate-spin text-primary"
              />
              <p className="text-sm font-medium text-muted">
                Loading conference records...
              </p>
            </div>
          ) : (
            <>
              {activeTab === "overview" ? (
                <div className="space-y-8">
                  {/* Welcome section */}
                  <div className="relative overflow-hidden rounded-2xl bg-primary p-6 text-primary-foreground shadow-lg sm:p-8">
                    <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[35px] border-surface/5" />
                    <div className="absolute -bottom-24 right-40 h-56 w-56 rounded-full bg-sage/10" />

                    <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
                      <div>
                        <span className="inline-block rounded-full bg-surface/10 px-3 py-1 text-[10px] font-bold tracking-[0.2em] text-lightsage">
                          CONFERENCE MANAGEMENT
                        </span>

                        <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
                          Welcome to your dashboard.
                        </h2>

                        <p className="mt-2 max-w-xl text-sm leading-6 text-offwhite">
                          Monitor registrations, submissions and
                          payments in one place.
                        </p>
                      </div>

                      <div className="rounded-xl border border-surface/20 bg-surface/10 p-5 backdrop-blur-sm">
                        <p className="text-[10px] font-bold tracking-[0.2em] text-lightsage">
                          EVENT DATES
                        </p>

                        <p className="mt-2 text-xl font-bold text-lightsage">
                          02 — 03 APRIL 2027
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                      title="Registrations"
                      value={registrations.length}
                      icon={Users}
                      description="Total registered participants"
                    />

                    <StatCard
                      title="Hero Submissions"
                      value={heroes.length}
                      icon={FileText}
                      description="Total enquiries received"
                    />

                    <StatCard
                      title="Payment Proofs"
                      value={payments.length}
                      icon={CreditCard}
                      description="Uploaded payment records"
                    />

                    <StatCard
                      title="Pending Reviews"
                      value={pendingCount}
                      icon={Clock3}
                      description="Records awaiting review"
                    />
                  </div>

                  {/* Overview panels */}
                  <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
                    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
                      <div className="flex items-center justify-between border-b border-line px-5 py-5 sm:px-6">
                        <div>
                          <h3 className="font-bold text-body">
                            Recent Registrations
                          </h3>
                          <p className="mt-1 text-xs text-muted">
                            Latest participant registrations
                          </p>
                        </div>

                        <button
                          onClick={() =>
                            setActiveTab("registrations")
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-sage"
                        >
                          View all
                          <ExternalLink size={13} />
                        </button>
                      </div>

                      <div className="divide-y divide-line">
                        {registrations.slice(0, 5).map((item) => (
                          <div
                            key={item._id}
                            className="flex items-center gap-3 px-5 py-4 sm:px-6"
                          >
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
                              {(item.fullName || "U")
                                .charAt(0)
                                .toUpperCase()}
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-body">
                                {item.fullName}
                              </p>

                              <p className="mt-1 truncate text-xs text-muted">
                                {item.category}
                              </p>
                            </div>

                            <span className="hidden text-xs text-muted sm:block">
                              {formatDate(item.createdAt)}
                            </span>
                          </div>
                        ))}

                        {!registrations.length && (
                          <p className="p-8 text-center text-sm text-muted">
                            No registrations yet.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-2xl border border-line bg-surface p-6 shadow-sm sm:p-7">
                      <div>
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-bold text-body">
                              Payment Overview
                            </h3>

                            <p className="mt-1 text-xs text-muted">
                              Total amount submitted
                            </p>
                          </div>

                          <div className="rounded-xl bg-sage/15 p-3 text-primary">
                            <CreditCard size={21} />
                          </div>
                        </div>

                        <h2 className="mt-8 text-3xl font-bold tracking-tight text-primary sm:text-4xl">
                          {formatCurrency(totalAmount)}
                        </h2>

                        <p className="mt-2 text-sm text-muted">
                          Across {payments.length} payment proof
                          records.
                        </p>
                      </div>

                      <button
                        onClick={() => setActiveTab("payments")}
                        className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition active:scale-[0.98] hover:bg-primary-hover"
                      >
                        View payment records
                        <ExternalLink size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
                  {/* Table heading */}
                  <div className="flex flex-col justify-between gap-4 border-b border-line p-5 sm:flex-row sm:items-center sm:px-6 sm:py-6">
                    <div>
                      <h2 className="text-lg font-bold text-body">
                        {pageTitle}
                      </h2>

                      <p className="mt-1 text-xs text-muted">
                        {currentRecords.length} records displayed
                      </p>
                    </div>

                    <button
                      onClick={downloadCSV}
                      disabled={!currentRecords.length}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition active:scale-[0.98] hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Download size={16} />
                      Export CSV
                    </button>
                  </div>

                  {/* Search and filters */}
                  <div className="flex flex-col gap-3 border-b border-line p-5 sm:flex-row sm:items-center sm:px-6">
                    <div className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-line bg-panel px-4 py-3 transition focus-within:border-primary focus-within:bg-surface">
                      <Search
                        size={17}
                        className="shrink-0 text-muted"
                      />

                      <input
                        type="text"
                        placeholder="Search by name, email, phone..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-transparent text-sm text-body outline-none placeholder:text-muted"
                      />
                    </div>

                    {activeTab !== "heroes" && (
                      <select
                        value={statusFilter}
                        onChange={(e) =>
                          setStatusFilter(e.target.value)
                        }
                        className="rounded-xl border border-line bg-panel px-4 py-3 text-sm text-body outline-none transition focus:border-primary"
                      >
                        <option value="all">All statuses</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    )}
                  </div>

                  {/* Records */}
                  {loading ? (
                    <div className="flex items-center justify-center gap-3 p-12 text-sm text-muted">
                      <RefreshCw
                        size={18}
                        className="animate-spin"
                      />
                      Refreshing records...
                    </div>
                  ) : currentRecords.length ? (
                    renderTable()
                  ) : (
                    <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                      <div className="rounded-full bg-soft p-4 text-muted">
                        <Search size={26} />
                      </div>

                      <h3 className="mt-4 font-bold text-body">
                        No records found
                      </h3>

                      <p className="mt-1 text-sm text-muted">
                        Try changing your search or filters.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </section>

        {/* Footer */}
        <footer className="flex flex-col gap-2 border-t border-line bg-surface px-5 py-5 text-center text-xs text-muted sm:flex-row sm:justify-between sm:text-left sm:px-8">
          <span>ICBD 2027 Admin Dashboard</span>

          <span>
            Beyond Digital: Building Adaptive, Intelligent and
            Sustainable Organizations
          </span>
        </footer>
      </main>

      {/* Payment proof modal */}
      {selectedProof && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-overlay/70 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProof(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-surface p-5 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div>
                <h3 className="text-lg font-bold text-body">
                  Payment Proof
                </h3>

                <p className="mt-1 text-xs text-muted">
                  {selectedProof.proofFileName}
                </p>
              </div>

              <button
                onClick={() => setSelectedProof(null)}
                className="rounded-lg p-2 text-muted transition hover:bg-soft hover:text-body"
              >
                <X size={21} />
              </button>
            </div>

            {selectedProof.proofFileMimeType?.startsWith("image/") ? (
              <div className="mt-5 flex max-h-[55vh] justify-center overflow-hidden rounded-xl bg-soft p-2">
                <img
                  className="max-h-[52vh] max-w-full rounded-lg object-contain"
                  src={getProofUrl(selectedProof)}
                  alt="Uploaded payment proof"
                />
              </div>
            ) : (
              <div className="mt-5 flex flex-col items-center gap-3 rounded-xl bg-panel p-10 text-muted">
                <FileText size={42} />

                <p className="text-sm font-medium">
                  {selectedProof.proofFileName}
                </p>

                <a
                  href={getProofUrl(selectedProof)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                >
                  Open document
                  <ExternalLink size={14} />
                </a>
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl bg-panel p-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-muted">Participant</p>
                <p className="mt-1 text-sm font-semibold text-body">
                  {selectedProof.fullName}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted">UTR Number</p>
                <p className="mt-1 text-sm font-semibold text-body">
                  {selectedProof.utrNumber}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted">Amount Paid</p>
                <p className="mt-1 text-sm font-bold text-primary">
                  {formatCurrency(selectedProof.amountPaid)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
