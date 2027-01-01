import { useState, useEffect } from "react";
import emailjs from "@emailjs/browser";
import {
  COMMITTEES,
  PERIODS,
  loadBudgets,
  saveBudgets,
  loadNotifications,
  saveNotifications,
} from "./data";
import "./App.css";

const currentYear = new Date().getFullYear();
const YEARS = Array.from({ length: 10 }, (_, i) => currentYear + i);

const statusClass = (status) => {
  if (status === "Approved") return "badge badge-approved";
  if (status === "Rejected") return "badge badge-rejected";
  if (status === "Needs Revision") return "badge badge-revision";
  if (status === "Under Review") return "badge badge-review";
  return "badge badge-submitted";
};

const formatGHS = (amount) => `GH₵ ${Number(amount || 0).toFixed(2)}`;

const detectRole = (email) => {
  const e = email.toLowerCase().trim();
  if (e.startsWith("admin")) return "admin";
  if (e.startsWith("finance")) return "finance";
  return "committee";
};

function StatusTracker({ budget }) {
  const steps = ["Submitted", "Under Review", "Approved"];
  let currentIndex = 0;
  if (budget.status === "Under Review") currentIndex = 1;
  if (budget.status === "Approved") currentIndex = 2;

  const isRevision = budget.status === "Needs Revision";
  const isRejected = budget.status === "Rejected";

  return (
    <div style={{ marginTop: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
        {steps.map((step, i) => {
          const done = i <= currentIndex && !isRevision && !isRejected;
          const active = i === currentIndex && !isRevision && !isRejected;
          return (
            <div key={step} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  background: done ? "#16a34a" : active ? "#2563eb" : "#cbd5e1",
                }}
              />
              <span
                style={{
                  fontSize: 12,
                  fontWeight: active ? 700 : 500,
                  color: done ? "#166534" : active ? "#1d4ed8" : "#64748b",
                }}
              >
                {step}
              </span>
              {i < steps.length - 1 && (
                <div
                  style={{
                    width: 28,
                    height: 2,
                    background: done ? "#16a34a" : "#e5e7eb",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      {isRevision && (
        <div style={{ marginTop: 6, fontSize: 12, color: "#92400e", fontWeight: 600 }}>
          🟡 Needs Revision — waiting for committee to update and resubmit
        </div>
      )}
      {isRejected && (
        <div style={{ marginTop: 6, fontSize: 12, color: "#991b1b", fontWeight: 600 }}>
          🔴 Rejected by finance
        </div>
      )}

      {budget.reviews?.length > 0 && (
        <div style={{ marginTop: 8, borderLeft: "2px solid #e5e7eb", paddingLeft: 10 }}>
          {budget.reviews.map((r, i) => (
            <div key={i} style={{ fontSize: 12, color: "#475569", marginBottom: 4 }}>
              <strong style={{ textTransform: "capitalize" }}>{r.by}</strong> —{" "}
              <span>{r.action}</span> ·{" "}
              <span>{new Date(r.at).toLocaleString()}</span>
              {r.comment && <div style={{ color: "#1f2937" }}>“{r.comment}”</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginRole, setLoginRole] = useState("committee");
  const [loginShake, setLoginShake] = useState(false);

  const [role, setRole] = useState("committee");
  const [year, setYear] = useState(currentYear);
  const [budgets, setBudgets] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedCommittee, setSelectedCommittee] = useState("CHOIR");

  const [title, setTitle] = useState("");
  const [period, setPeriod] = useState("MID");
  const [items, setItems] = useState([
    { category: "Program", description: "", qty: 1, unitCost: 0 },
  ]);
  const [comment, setComment] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [toast, setToast] = useState("");
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  };

  useEffect(() => {
    setBudgets(loadBudgets());
    setNotifications(loadNotifications());
  }, []);

  const persist = (next) => {
    setBudgets(next);
    saveBudgets(next);
  };

  const persistNotifications = (next) => {
    setNotifications(next);
    saveNotifications(next);
  };

  const addNotification = (message, forRole = "all") => {
    const n = {
      id: Date.now() + Math.random(),
      message,
      forRole,
      read: false,
      at: new Date().toISOString(),
    };
    persistNotifications([n, ...notifications]);
  };

  const markNotificationsRead = () => {
    persistNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter(
    (n) => !n.read && (n.forRole === "all" || n.forRole === loginRole)
  ).length;

  const totalAmount = items.reduce(
    (sum, it) => sum + Number(it.qty || 0) * Number(it.unitCost || 0),
    0
  );

  const addItem = () => {
    setItems([...items, { category: "Program", description: "", qty: 1, unitCost: 0 }]);
  };

  const updateItem = (index, field, value) => {
    const next = [...items];
    next[index][field] = value;
    setItems(next);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const startEdit = (budget) => {
    setEditingId(budget.id);
    setTitle(budget.title);
    setPeriod(budget.period);
    setItems(
      budget.items.map((it) => ({
        category: it.category,
        description: it.description,
        qty: it.qty,
        unitCost: it.unitCost,
      }))
    );
    showToast("Editing budget");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setTitle("");
    setPeriod("MID");
    setItems([{ category: "Program", description: "", qty: 1, unitCost: 0 }]);
    showToast("Edit cancelled");
  };

  const submitBudget = (e) => {
    e.preventDefault();
    const cleanItems = items.map((it) => ({
      ...it,
      total: Number(it.qty || 0) * Number(it.unitCost || 0),
    }));

    if (editingId) {
      const next = budgets.map((b) => {
        if (b.id !== editingId) return b;
        return {
          ...b,
          title: title || `${year} ${period} Budget`,
          period,
          items: cleanItems,
          totalAmount,
          status: "Submitted",
          submittedAt: new Date().toISOString(),
          reviews: [
            ...(b.reviews || []),
            {
              by: "committee",
              action: "Resubmitted",
              comment: "Budget updated and resubmitted after revision.",
              at: new Date().toISOString(),
            },
          ],
        };
      });
      persist(next);
      cancelEdit();
      showToast("Budget resubmitted ✔");
      addNotification("Committee resubmitted a budget for review", "finance");
      return;
    }

    const newBudget = {
      id: `${year}-${period}-${selectedCommittee}-${Date.now()}`,
      year,
      period,
      committeeId: selectedCommittee,
      committeeName: COMMITTEES.find((c) => c.id === selectedCommittee)?.name,
      title: title || `${year} ${period} Budget`,
      items: cleanItems,
      totalAmount,
      status: "Submitted",
      submittedAt: new Date().toISOString(),
      reviews: [],
    };
    persist([newBudget, ...budgets]);
    setTitle("");
    setItems([{ category: "Program", description: "", qty: 1, unitCost: 0 }]);
    showToast("Budget submitted ✔");
    addNotification(
      `New budget submitted by ${newBudget.committeeName}`,
      "finance"
    );
  };

  const reviewBudget = (budgetId, action, reviewComment) => {
    const budget = budgets.find((b) => b.id === budgetId);
    if (!budget) return;

    const next = budgets.map((b) => {
      if (b.id !== budgetId) return b;
      return {
        ...b,
        status: action,
        reviews: [
          ...(b.reviews || []),
          { by: role, action, comment: reviewComment, at: new Date().toISOString() },
        ],
      };
    });

    persist(next);
    showToast(`Marked as ${action}`);
    addNotification(`Finance marked a budget as ${action}`, "committee");

    const committee = COMMITTEES.find((c) => c.id === budget.committeeId);
    const toEmail = committee?.notifyEmail || "carqwabena574@gmail.com";

    const templateParams = {
      to_email: toEmail,
      committee_name: budget.committeeName,
      budget_title: budget.title,
      period: PERIODS.find((p) => p.id === budget.period)?.label || budget.period,
      status: action,
      comment: reviewComment || "(no comment)",
      submitted_at: new Date(budget.submittedAt).toLocaleString(),
    };

    emailjs
      .send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        templateParams,
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      )
      .then(() => console.log("Email sent to", toEmail))
      .catch((err) => console.error("EmailJS error:", err));
  };

  const deleteBudget = (id) => {
    if (!confirm("Delete this budget?")) return;
    persist(budgets.filter((b) => b.id !== id));
    showToast("Budget deleted");
  };

  const filteredBudgets = budgets.filter((b) => b.year === year);

  const exportCSV = () => {
    const headers = ["Committee", "Title", "Period", "Year", "Total", "Status", "Submitted At"];
    const rows = filteredBudgets.map((b) => [
      b.committeeName,
      b.title,
      PERIODS.find((p) => p.id === b.period)?.label || b.period,
      b.year,
      `GH₵ ${b.totalAmount.toFixed(2)}`,
      b.status,
      b.submittedAt,
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((field) => `"${String(field).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `church-budgets-${year}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("CSV exported");
  };

  const chartData = COMMITTEES.map((c) => {
    const total = filteredBudgets
      .filter((b) => b.committeeId === c.id)
      .reduce((sum, b) => sum + b.totalAmount, 0);
    return { name: c.name, total };
  });
  const maxTotal = Math.max(...chartData.map((d) => d.total), 1);

  const totalAmountAll = filteredBudgets.reduce((s, b) => s + b.totalAmount, 0);
  const countApproved = filteredBudgets.filter((b) => b.status === "Approved").length;
  const countPending = filteredBudgets.filter(
    (b) => b.status === "Submitted" || b.status === "Under Review"
  ).length;
  const countRejected = filteredBudgets.filter(
    (b) => b.status === "Rejected" || b.status === "Needs Revision"
  ).length;

  if (!isLoggedIn) {
    const detectedRole = loginEmail ? detectRole(loginEmail) : null;

    return (
      <div className="login-wrapper">
        <div className={`login-card ${loginShake ? "shake" : ""}`}>
          <h2>Church Budget System</h2>
          <p style={{ fontSize: 13, color: "#6b7280" }}>
            Enter your account details to continue
          </p>

          <div className="row">
            <input
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="Email address"
              style={{ width: "100%" }}
            />
          </div>

          <div className="row">
            <input
              type="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Password"
              style={{ width: "100%" }}
            />
          </div>

          {detectedRole && (
            <p style={{ fontSize: 13, color: "#1d4ed8", marginTop: 4 }}>
              Detected role: <strong>{detectedRole}</strong>
            </p>
          )}

          <button
            className="btn btn-primary"
            onClick={() => {
              if (!loginEmail || !loginPassword) {
                setLoginShake(true);
                setTimeout(() => setLoginShake(false), 400);
                return;
              }
              const detected = detectRole(loginEmail);
              const emailLower = loginEmail.toLowerCase();
              if (detected === "committee") {
                const matched = COMMITTEES.find((c) => emailLower.startsWith(c.id.toLowerCase()));
                setSelectedCommittee(matched ? matched.id : "CHOIR");
              }
              setLoginRole(detected);
              setRole(detected);
              setIsLoggedIn(true);
              showToast(`Welcome (${detected})`);
            }}
          >
            Sign In
          </button>
        </div>
        {toast && <div className="toast">{toast}</div>}
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="topbar">
        <h1>Church Budget System</h1>
        <div className="controls">
          <button
            className="btn btn-primary"
            onClick={() => {
              setShowNotifications(!showNotifications);
              if (!showNotifications) markNotificationsRead();
            }}
            style={{ position: "relative" }}
          >
            🔔 Notifications
            {unreadCount > 0 && (
              <span
                style={{
                  background: "#dc2626",
                  color: "white",
                  borderRadius: "999px",
                  fontSize: 11,
                  padding: "1px 6px",
                  marginLeft: 6,
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {loginRole === "admin" && (
            <>
              <label>View As</label>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="admin">Admin</option>
                <option value="finance">Finance</option>
                <option value="committee">Committee</option>
              </select>
            </>
          )}

          <label>Year</label>
          <select value={year} onChange={(e) => setYear(Number(e.target.value))}>
            {YEARS.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>

          {(loginRole === "admin" || loginRole === "finance") && (
            <>
              <label>Committee</label>
              <select
                value={selectedCommittee}
                onChange={(e) => setSelectedCommittee(e.target.value)}
              >
                {COMMITTEES.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </>
          )}

          <button
            className="btn btn-danger"
            onClick={() => {
              setIsLoggedIn(false);
              setLoginEmail("");
              setLoginPassword("");
              setShowNotifications(false);
              showToast("Signed out");
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {showNotifications && (
        <div className="card fade-in" style={{ borderLeft: "4px solid #2563eb" }}>
          <h3>Notifications</h3>
          {notifications.length === 0 && <p>No notifications yet.</p>}
          {notifications.map((n) => (
            <div
              key={n.id}
              style={{
                padding: 8,
                borderBottom: "1px solid #e5e7eb",
                fontSize: 13,
                color: "#1f2937",
              }}
            >
              {n.message}
              <div style={{ fontSize: 11, color: "#6b7280" }}>
                {new Date(n.at).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}

      <p style={{ fontSize: 13, color: "#6b7280" }}>
        Offline Dev Mode — logged in as <strong>{loginRole}</strong>. Data stored in browser localStorage.
      </p>

      {/* COMMITTEE VIEW */}
      {role === "committee" && (
        <>
          <div className="card fade-in">
            <h2>
              {editingId ? "Edit & Resubmit Budget" : "Submit Budget"} —{" "}
              {COMMITTEES.find((c) => c.id === selectedCommittee)?.name}
            </h2>
            <form onSubmit={submitBudget}>
              <div className="row">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={`${year} ${period} Budget`}
                  style={{ width: 300 }}
                />
                <select value={period} onChange={(e) => setPeriod(e.target.value)}>
                  {PERIODS.map((p) => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </select>
              </div>

              <h3>Line Items</h3>
              {items.map((it, index) => (
                <div className="row" key={index}>
                  <input
                    value={it.category}
                    onChange={(e) => updateItem(index, "category", e.target.value)}
                    placeholder="Category"
                  />
                  <input
                    value={it.description}
                    onChange={(e) => updateItem(index, "description", e.target.value)}
                    placeholder="Description"
                    style={{ width: 220 }}
                  />
                  <input
                    type="number"
                    value={it.qty}
                    onChange={(e) => updateItem(index, "qty", e.target.value)}
                    style={{ width: 80 }}
                  />
                  <input
                    type="number"
                    value={it.unitCost}
                    onChange={(e) => updateItem(index, "unitCost", e.target.value)}
                    style={{ width: 110 }}
                  />
                  <span>{formatGHS(Number(it.qty || 0) * Number(it.unitCost || 0))}</span>
                  <button type="button" className="btn btn-danger" onClick={() => removeItem(index)}>
                    Remove
                  </button>
                </div>
              ))}

              <div className="row">
                <button type="button" className="btn btn-primary" onClick={addItem}>
                  + Add Item
                </button>
                <strong>Total: {formatGHS(totalAmount)}</strong>
              </div>

              <div className="row">
                <button type="submit" className="btn btn-primary">
                  {editingId ? "Resubmit Updated Budget" : "Submit Budget"}
                </button>
                {editingId && (
                  <button type="button" className="btn btn-danger" onClick={cancelEdit}>
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="card fade-in">
            <h2>My Committee's Budgets — {year}</h2>
            {filteredBudgets.filter((b) => b.committeeId === selectedCommittee).length === 0 && (
              <p>No budgets submitted yet.</p>
            )}
            {filteredBudgets
              .filter((b) => b.committeeId === selectedCommittee)
              .map((b) => (
                <div key={b.id} className="card fade-in" style={{ boxShadow: "none", border: "1px solid #e5e7eb" }}>
                  <h3>{b.title}</h3>
                  <span className={statusClass(b.status)}>{b.status}</span>
                  <p>Period: {PERIODS.find((p) => p.id === b.period)?.label}</p>
                  <p>Total: {formatGHS(b.totalAmount)}</p>

                  <StatusTracker budget={b} />

                  <div className="row" style={{ marginTop: 10 }}>
                    {(b.status === "Needs Revision" || b.status === "Submitted" || b.status === "Rejected") && (
                      <button className="btn btn-revise" onClick={() => startEdit(b)}>
                        Edit & Resubmit
                      </button>
                    )}
                    <button className="btn btn-danger" onClick={() => deleteBudget(b.id)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </>
      )}

      {/* FINANCE VIEW */}
      {role === "finance" && (
        <div className="card fade-in">
          <h2>Finance Review — {year}</h2>
          <button className="btn btn-primary" onClick={exportCSV} style={{ marginBottom: 12 }}>
            Export CSV
          </button>
          {filteredBudgets.length === 0 && <p>No budgets submitted.</p>}
          {filteredBudgets.map((b) => (
            <div key={b.id} className="card fade-in" style={{ boxShadow: "none", border: "1px solid #e5e7eb" }}>
              <h3>{b.committeeName} — {b.title}</h3>
              <span className={statusClass(b.status)}>{b.status}</span>
              <p>Total: {formatGHS(b.totalAmount)}</p>

              <StatusTracker budget={b} />

              <div className="row" style={{ marginTop: 10 }}>
                <input
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Review comment"
                  style={{ width: 260 }}
                />
                <button className="btn btn-approve" onClick={() => { reviewBudget(b.id, "Approved", comment); setComment(""); }}>
                  Approve
                </button>
                <button className="btn btn-reject" onClick={() => { reviewBudget(b.id, "Rejected", comment); setComment(""); }}>
                  Reject
                </button>
                <button className="btn btn-revise" onClick={() => { reviewBudget(b.id, "Needs Revision", comment); setComment(""); }}>
                  Needs Revision
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADMIN VIEW */}
      {role === "admin" && (
        <>
          <div className="card fade-in">
            <h2>Admin Overview — {year}</h2>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 16 }}>
              <div className="card" style={{ flex: "1 1 150px", boxShadow: "none", border: "1px solid #e5e7eb" }}>
                <p style={{ margin: 0, fontSize: 12 }}>Total Amount</p>
                <strong style={{ fontSize: 20 }}>{formatGHS(totalAmountAll)}</strong>
              </div>
              <div className="card" style={{ flex: "1 1 150px", boxShadow: "none", border: "1px solid #e5e7eb" }}>
                <p style={{ margin: 0, fontSize: 12 }}>Approved</p>
                <strong style={{ fontSize: 20 }}>{countApproved}</strong>
              </div>
              <div className="card" style={{ flex: "1 1 150px", boxShadow: "none", border: "1px solid #e5e7eb" }}>
                <p style={{ margin: 0, fontSize: 12 }}>Pending Review</p>
                <strong style={{ fontSize: 20 }}>{countPending}</strong>
              </div>
              <div className="card" style={{ flex: "1 1 150px", boxShadow: "none", border: "1px solid #e5e7eb" }}>
                <p style={{ margin: 0, fontSize: 12 }}>Rejected / Revision</p>
                <strong style={{ fontSize: 20 }}>{countRejected}</strong>
              </div>
            </div>

            <button className="btn btn-primary" onClick={exportCSV}>
              Export CSV
            </button>
          </div>

          <div className="card fade-in">
            <h3>Total Budget by Committee — {year}</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {chartData.map((d) => (
                <div key={d.name}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
                    <span>{d.name}</span>
                    <span>{formatGHS(d.total)}</span>
                  </div>
                  <div style={{ background: "#e5e7eb", borderRadius: 6, height: 10 }}>
                    <div
                      style={{
                        width: `${(d.total / maxTotal) * 100}%`,
                        background: "#2563eb",
                        height: 10,
                        borderRadius: 6,
                        transition: "width 0.6s ease",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card fade-in">
            <h3>All Budgets — {year}</h3>
            <table>
              <thead>
                <tr>
                  <th>Committee</th>
                  <th>Title</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredBudgets.map((b) => (
                  <tr key={b.id}>
                    <td>{b.committeeName}</td>
                    <td>{b.title}</td>
                    <td>{formatGHS(b.totalAmount)}</td>
                    <td><span className={statusClass(b.status)}>{b.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}