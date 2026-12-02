import { useEffect, useMemo, useRef, useState } from "react";
import "./AdminPanel.css";
import ResultPie from "./ResultPie";

const CATEGORIES = [
  "College Council",
  "Education",
  "Sports",
  "Cultural",
  "Student Welfare",
];
const STATUSES = ["Upcoming", "Ongoing", "Closed"];
const FIRST_ID = 2500039020;
const LAST_ID = 2500039110;

const SECTIONS = [
  { name: "Overview", icon: "⌂" },
  { name: "Activity", icon: "🔔" },
  { name: "Elections", icon: "🗳️" },
  { name: "Candidates", icon: "👤" },
  { name: "Students", icon: "🎓" },
  { name: "Results", icon: "📊" },
  { name: "Suggestions", icon: "💬" },
  { name: "Support", icon: "🛟" },
  { name: "Settings", icon: "⚙️" },
];

function read(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function readProfile(id) {
  try {
    return JSON.parse(localStorage.getItem(`kluStudentProfile_${id}`)) || {};
  } catch {
    return {};
  }
}

const TYPE_LABEL = {
  login: "Login",
  profile: "Profile",
  application: "Application",
  vote: "Vote",
  feedback: "Feedback",
  support: "Support",
};
const TYPE_GOTO = {
  login: "Students",
  profile: "Students",
  application: "Candidates",
  vote: "Results",
  feedback: "Suggestions",
  support: "Support",
};

function fmt(date) {
  const d = new Date(date);
  return isNaN(d) ? "-" : d.toLocaleString();
}

export default function AdminPanel({
  adminName,
  demoCandidates = [],
  onLogout,
  theme = "light",
  onToggleTheme,
  readOnly = false,
}) {
  // Observers only get the Results page.
  const sections = readOnly
    ? SECTIONS.filter((s) => s.name === "Results")
    : SECTIONS;
  const [section, setSection] = useState(readOnly ? "Results" : "Overview");
  const [elections, setElections] = useState(() => read("kluManagedElections"));
  const [applications, setApplications] = useState(() =>
    read("kluCandidateApplications")
  );
  const [feedback, setFeedback] = useState(() => read("kluFeedback"));
  const [support, setSupport] = useState(() => read("kluSupportRequests"));
  const [votes, setVotes] = useState(() => read("kluVotingHistory"));
  const [activity, setActivity] = useState(() => read("kluActivityLog"));
  const [seenAt, setSeenAt] = useState(
    () => localStorage.getItem("kluAdminSeen") || ""
  );
  const [actFilter, setActFilter] = useState("All");

  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [candFilter, setCandFilter] = useState("Pending");
  const [expanded, setExpanded] = useState(null);
  const [studentSearch, setStudentSearch] = useState("");
  const [feedbackFilter, setFeedbackFilter] = useState("All");
  const [toast, setToast] = useState("");

  function flash(text) {
    setToast(text);
    setTimeout(() => setToast(""), 2500);
  }

  function persist(key, setter, value) {
    setter(value);
    localStorage.setItem(key, JSON.stringify(value));
  }

  function reload() {
    setElections(read("kluManagedElections"));
    setApplications(read("kluCandidateApplications"));
    setFeedback(read("kluFeedback"));
    setSupport(read("kluSupportRequests"));
    setVotes(read("kluVotingHistory"));
    flash("Data refreshed");
  }

  // ---------- Live link with the student portal ----------
  const rawRef = useRef({});
  const lastActivity = useRef(read("kluActivityLog").length);

  useEffect(() => {
    const sync = (key, setter) => {
      const raw = localStorage.getItem(key) || "[]";
      if (rawRef.current[key] === raw) return;
      rawRef.current[key] = raw;
      setter(read(key));
    };

    const refresh = () => {
      sync("kluManagedElections", setElections);
      sync("kluCandidateApplications", setApplications);
      sync("kluFeedback", setFeedback);
      sync("kluSupportRequests", setSupport);
      sync("kluVotingHistory", setVotes);
      sync("kluActivityLog", setActivity);

      const log = read("kluActivityLog");
      if (!readOnly && log.length > lastActivity.current) {
        const latest = log[log.length - 1];
        flash(`New: ${latest.studentId} ${latest.text}`);
      }
      lastActivity.current = log.length;
    };

    window.addEventListener("storage", refresh);
    const timer = setInterval(refresh, 3000);
    return () => {
      window.removeEventListener("storage", refresh);
      clearInterval(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- Elections ----------
  function createElection() {
    if (!newName.trim() || !newCategory) {
      flash("Enter an election name and choose a category.");
      return;
    }
    const election = {
      id: Date.now(),
      name: newName.trim(),
      category: newCategory,
      status: "Upcoming",
      createdAt: new Date().toISOString(),
    };
    persist("kluManagedElections", setElections, [...elections, election]);
    setNewName("");
    setNewCategory("");
    flash("Election created");
  }

  function setElectionStatus(id, status) {
    persist(
      "kluManagedElections",
      setElections,
      elections.map((e) =>
        e.id === id
          ? {
              ...e,
              status,
              resultsPublished: status === "Closed" ? e.resultsPublished : false,
            }
          : e
      )
    );
  }

  function publishResults(election, publish) {
    const question = publish
      ? `Publish final results for "${election.name}"? The candidate with the most votes will be declared the winner, and students and observers will see the result.`
      : `Hide the results of "${election.name}" from students and observers?`;
    if (!window.confirm(question)) return;

    // Finalise the winner(s): the candidate(s) with the most votes.
    const categoryResult = results.find((r) => r.category === election.category);
    const topCount =
      categoryResult && categoryResult.rows.length
        ? categoryResult.rows[0].count
        : 0;
    const winners =
      publish && topCount > 0
        ? categoryResult.rows
            .filter((row) => row.count === topCount)
            .map((row) => ({
              name: row.name,
              position: row.position,
              count: row.count,
            }))
        : [];

    persist(
      "kluManagedElections",
      setElections,
      elections.map((e) =>
        e.id === election.id
          ? {
              ...e,
              resultsPublished: publish,
              publishedAt: publish ? new Date().toISOString() : null,
              winners: publish ? winners : null,
              totalVotes: publish && categoryResult ? categoryResult.total : null,
            }
          : e
      )
    );
    flash(
      !publish
        ? "Results hidden"
        : winners.length === 1
        ? `Final results published. Winner: ${winners[0].name}`
        : winners.length > 1
        ? "Final results published. It is a tie."
        : "Final results published. No votes were cast."
    );
  }

  function deleteElection(id) {
    if (!window.confirm("Delete this election?")) return;
    persist(
      "kluManagedElections",
      setElections,
      elections.filter((e) => e.id !== id)
    );
  }

  // ---------- Candidates ----------
  function setApplicationStatus(id, status) {
    persist(
      "kluCandidateApplications",
      setApplications,
      applications.map((a) => (a.id === id ? { ...a, status } : a))
    );
    flash(`Application ${status.toLowerCase()}`);
  }

  function deleteApplication(id) {
    if (!window.confirm("Permanently delete this application?")) return;
    persist(
      "kluCandidateApplications",
      setApplications,
      applications.filter((a) => a.id !== id)
    );
  }

  const approvedApplications = applications.filter(
    (a) => a.status === "Approved"
  );
  const allApproved = [...demoCandidates, ...approvedApplications];

  // ---------- Students ----------
  const students = useMemo(() => {
    const list = [];
    for (let id = FIRST_ID; id <= LAST_ID; id++) {
      const profile = readProfile(id);
      const voteCount = votes.filter((v) => String(v.voterId) === String(id)).length;
      list.push({ id: String(id), profile, voteCount });
    }
    return list;
  }, [votes, activity]);

  const filteredStudents = students.filter((s) => {
    const q = studentSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      s.id.includes(q) ||
      (s.profile.fullName || "").toLowerCase().includes(q) ||
      (s.profile.department || "").toLowerCase().includes(q)
    );
  });

  const uniqueVoters = new Set(votes.map((v) => String(v.voterId))).size;

  // ---------- Results ----------
  const results = useMemo(() => {
    return CATEGORIES.map((category) => {
      const candidates = allApproved.filter((c) => c.category === category);
      const categoryVotes = votes.filter((v) => v.category === category);
      const rows = candidates.map((c) => ({
        key: `${c.fullName}|${c.position}`,
        name: c.fullName,
        position: c.position,
        count: categoryVotes.filter(
          (v) =>
            v.candidateName === c.fullName &&
            v.candidatePosition === c.position
        ).length,
      }));
      rows.sort((a, b) => b.count - a.count);
      return { category, rows, total: categoryVotes.length };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [votes, applications, demoCandidates]);

  // ---------- Suggestions ----------
  const filteredFeedback = feedback
    .filter((f) => feedbackFilter === "All" || f.category === feedbackFilter)
    .slice()
    .reverse();

  function deleteFeedback(id) {
    persist(
      "kluFeedback",
      setFeedback,
      feedback.filter((f) => f.id !== id)
    );
  }

  // ---------- Settings ----------
  function clearVotes() {
    if (!window.confirm("Clear ALL votes and voting history? This cannot be undone.")) return;
    localStorage.removeItem("kluVotingHistory");
    localStorage.removeItem("kluVotedCategories");
    setVotes([]);
    flash("All votes cleared. Students must refresh to vote again.");
  }

  function clearKey(key, setter, label) {
    if (!window.confirm(`Clear all ${label}? This cannot be undone.`)) return;
    localStorage.removeItem(key);
    setter([]);
    flash(`${label} cleared`);
  }

  // ---------- Render helpers ----------
  const pendingCount = applications.filter((a) => a.status === "Pending").length;
  const unread = activity.filter((a) => !seenAt || a.at > seenAt).length;

  function markAllRead() {
    const now = new Date().toISOString();
    localStorage.setItem("kluAdminSeen", now);
    setSeenAt(now);
  }

  function renderActivityRow(a) {
    const isNew = !readOnly && (!seenAt || a.at > seenAt);
    return (
      <div className={`adm-row adm-activity ${isNew ? "new" : ""}`} key={a.id}>
        <div>
          <strong>{a.studentId}</strong> {a.text}
          <p>{fmt(a.at)}</p>
        </div>
        <div className="adm-row-actions">
          {isNew && <span className="adm-badge pending">New</span>}
          <span className="adm-badge">{TYPE_LABEL[a.type] || a.type}</span>
          <button onClick={() => setSection(TYPE_GOTO[a.type] || "Students")}>
            View
          </button>
        </div>
      </div>
    );
  }

  function renderOverview() {
    return (
      <>
        <div className="adm-stats">
          <Stat icon="🗳️" label="Total Elections" value={elections.length} />
          <Stat icon="👥" label="Approved Candidates" value={allApproved.length} />
          <Stat icon="🎓" label="Registered Students" value={students.length} />
          <Stat icon="✓" label="Total Votes" value={votes.length} />
          <Stat icon="⏳" label="Pending Applications" value={pendingCount} />
          {!readOnly && (
            <Stat icon="🔔" label="New Student Activity" value={unread} />
          )}
          <Stat
            icon="📈"
            label="Turnout"
            value={`${Math.round((uniqueVoters / students.length) * 100)}%`}
          />
        </div>

        <div className="adm-card">
          <h2>Quick Actions</h2>
          <div className="adm-actions">
            <button onClick={() => setSection("Candidates")}>
              {readOnly ? "View applications" : "Review applications"}{" "}
              {pendingCount > 0 && <b>({pendingCount})</b>}
            </button>
            {!readOnly && (
              <button onClick={() => setSection("Elections")}>Create election</button>
            )}
            <button onClick={() => setSection("Results")}>View results</button>
            <button onClick={() => setSection("Suggestions")}>
              Read suggestions ({feedback.length})
            </button>
          </div>
        </div>

        <div className="adm-card">
          <h2>Recent Student Activity</h2>
          {activity.length === 0 ? (
            <p className="adm-empty">No student activity yet.</p>
          ) : (
            activity.slice(-5).reverse().map(renderActivityRow)
          )}
        </div>

        <div className="adm-card">
          <h2>Recent Votes</h2>
          {votes.length === 0 ? (
            <p className="adm-empty">No votes have been cast yet.</p>
          ) : (
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Candidate</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {votes
                  .slice(-5)
                  .reverse()
                  .map((v, i) => (
                    <tr key={i}>
                      <td>{v.category}</td>
                      <td>{v.candidateName}</td>
                      <td>{fmt(v.votingDate)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
          <p className="adm-note">Voter identities are not shown here to keep votes anonymous.</p>
        </div>
      </>
    );
  }

  function renderActivity() {
    const types = ["All", "application", "profile", "vote", "feedback", "support", "login"];
    const list = activity
      .filter((a) => actFilter === "All" || a.type === actFilter)
      .slice()
      .reverse();

    return (
      <>
        <div className="adm-tabs">
          {types.map((t) => (
            <button
              key={t}
              className={actFilter === t ? "active" : ""}
              onClick={() => setActFilter(t)}
            >
              {t === "All" ? "All" : TYPE_LABEL[t]}
            </button>
          ))}
          {!readOnly && <button onClick={markAllRead}>Mark all as read</button>}
        </div>

        <div className="adm-card">
          <h2>Student Activity ({list.length})</h2>
          {list.length === 0 ? (
            <p className="adm-empty">
              No student activity yet. Changes students make will appear here
              as they happen.
            </p>
          ) : (
            list.map(renderActivityRow)
          )}
        </div>
      </>
    );
  }

  function renderElections() {
    return (
      <>
        {!readOnly && (
        <div className="adm-card">
          <h2>Create New Election</h2>
          <div className="adm-form-row">
            <input
              type="text"
              placeholder="Election name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
            >
              <option value="">Select category</option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <button className="adm-primary" onClick={createElection}>
              + Create
            </button>
          </div>
        </div>
        )}

        <div className="adm-card">
          <h2>All Elections ({elections.length})</h2>
          {!readOnly && (
            <p className="adm-note">
              Close an election, then press Publish final results to show them to students and observers.
            </p>
          )}
          {elections.length === 0 ? (
            <p className="adm-empty">No elections created yet.</p>
          ) : (
            elections.map((e) => (
              <div className="adm-row" key={e.id}>
                <div>
                  <strong>{e.name}</strong>
                  <p>{e.category}</p>
                  {e.resultsPublished && e.winners && (
                    <p>
                      🏆{" "}
                      {e.winners.length === 0
                        ? "No winner (no votes cast)"
                        : e.winners.length === 1
                        ? `Winner: ${e.winners[0].name}`
                        : `Tie: ${e.winners.map((w) => w.name).join(", ")}`}
                    </p>
                  )}
                </div>
                <div className="adm-row-actions">
                  <span className={`adm-badge ${e.status.toLowerCase()}`}>
                    {e.status}
                  </span>
                  {!readOnly && (
                    <>
                      {e.status === "Closed" &&
                        (e.resultsPublished ? (
                          <>
                            <span className="adm-badge approved">
                              Results published
                            </span>
                            <button onClick={() => publishResults(e, false)}>
                              Unpublish
                            </button>
                          </>
                        ) : (
                          <button
                            className="adm-primary"
                            onClick={() => publishResults(e, true)}
                          >
                            Publish final results
                          </button>
                        ))}
                      <select
                        value={e.status}
                        onChange={(ev) => setElectionStatus(e.id, ev.target.value)}
                      >
                        {STATUSES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                      <button className="adm-danger" onClick={() => deleteElection(e.id)}>
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </>
    );
  }

  function renderCandidates() {
    const filters = ["Pending", "Approved", "Rejected", "All"];
    const list = applications
      .filter((a) => candFilter === "All" || a.status === candFilter)
      .slice()
      .reverse();

    return (
      <>
        <div className="adm-tabs">
          {filters.map((f) => (
            <button
              key={f}
              className={candFilter === f ? "active" : ""}
              onClick={() => setCandFilter(f)}
            >
              {f}
              {f !== "All" && (
                <span>{applications.filter((a) => a.status === f).length}</span>
              )}
            </button>
          ))}
        </div>

        <div className="adm-card">
          <h2>Candidate Applications</h2>
          {list.length === 0 ? (
            <p className="adm-empty">No {candFilter.toLowerCase()} applications.</p>
          ) : (
            list.map((a) => (
              <div className="adm-application" key={a.id}>
                <div className="adm-application-top">
                  {a.photo ? (
                    <img src={a.photo} alt={a.fullName} />
                  ) : (
                    <div className="adm-avatar">♙</div>
                  )}
                  <div className="adm-application-info">
                    <strong>{a.fullName}</strong>
                    <p>
                      {a.position} · {a.category}
                    </p>
                    <p>
                      {a.studentId} · {a.department} · {a.year}
                    </p>
                    <small>Submitted {fmt(a.submittedAt)}</small>
                  </div>
                  <span className={`adm-badge ${String(a.status).toLowerCase()}`}>
                    {a.status}
                  </span>
                </div>

                {expanded === a.id && (
                  <div className="adm-application-body">
                    <h4>Why I want to be a candidate</h4>
                    <p>{a.manifesto}</p>
                    <h4>Why vote for me</h4>
                    <p>{a.campaignMessage}</p>
                  </div>
                )}

                <div className="adm-row-actions">
                  <button onClick={() => setExpanded(expanded === a.id ? null : a.id)}>
                    {expanded === a.id ? "Hide details" : "View details"}
                  </button>
                  {!readOnly && a.status !== "Approved" && (
                    <button
                      className="adm-primary"
                      onClick={() => setApplicationStatus(a.id, "Approved")}
                    >
                      Approve
                    </button>
                  )}
                  {!readOnly && a.status !== "Rejected" && (
                    <button
                      className="adm-danger"
                      onClick={() => setApplicationStatus(a.id, "Rejected")}
                    >
                      Reject
                    </button>
                  )}
                  {!readOnly && a.status !== "Pending" && (
                    <button onClick={() => setApplicationStatus(a.id, "Pending")}>
                      Reset to pending
                    </button>
                  )}
                  {!readOnly && (
                    <button className="adm-danger" onClick={() => deleteApplication(a.id)}>
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="adm-card">
          <h2>Demo Candidates ({demoCandidates.length})</h2>
          <p className="adm-note">Built-in sample candidates. They are always approved.</p>
          <table className="adm-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Position</th>
                <th>Category</th>
              </tr>
            </thead>
            <tbody>
              {demoCandidates.map((c) => (
                <tr key={c.id}>
                  <td>{c.fullName}</td>
                  <td>{c.position}</td>
                  <td>{c.category}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    );
  }

  function renderStudents() {
    return (
      <div className="adm-card">
        <h2>Registered Students ({students.length})</h2>
        <input
          className="adm-search"
          placeholder="Search by ID, name or department"
          value={studentSearch}
          onChange={(e) => setStudentSearch(e.target.value)}
        />
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Email</th>
                <th>Name</th>
                <th>Department</th>
                <th>Year</th>
                <th>Votes cast</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((s) => (
                <tr key={s.id}>
                  <td>{s.id}</td>
                  <td>{s.id}@kluniversity.in</td>
                  <td>{s.profile.fullName || "-"}</td>
                  <td>{s.profile.department || "-"}</td>
                  <td>{s.profile.year || "-"}</td>
                  <td>{s.voteCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredStudents.length === 0 && <p className="adm-empty">No students match.</p>}
      </div>
    );
  }

  function renderResults() {
    const publishedCategories = new Set(
      elections
        .filter((e) => e.status === "Closed" && e.resultsPublished)
        .map((e) => e.category)
    );
    const shown = readOnly
      ? results.filter((r) => publishedCategories.has(r.category))
      : results;

    const finalised = (category) =>
      elections.find(
        (e) =>
          e.category === category &&
          e.status === "Closed" &&
          e.resultsPublished &&
          e.winners
      );
    const winnerKeysFor = (category) =>
      new Set(
        ((finalised(category) || {}).winners || []).map(
          (w) => `${w.name}|${w.position}`
        )
      );
    const winnerBanner = (category) => {
      const done = finalised(category);
      if (!done) return null;
      const w = done.winners;
      return (
        <div className="adm-winner">
          {w.length === 0
            ? "No votes were cast. No winner."
            : w.length === 1
            ? `🏆 Winner: ${w[0].name} (${w[0].position}) with ${w[0].count} votes`
            : `Tie: ${w.map((x) => x.name).join(" and ")} with ${w[0].count} votes each`}
        </div>
      );
    };

    return (
      <>
        {readOnly && shown.length === 0 && (
          <div className="adm-card">
            <h2>Final results</h2>
            <p className="adm-empty">
              Final results will appear here once the administration
              publishes them.
            </p>
          </div>
        )}
        {shown.map((r) => (
          <div className="adm-card" key={r.category}>
            <div className="adm-card-head">
              <h2>{r.category}</h2>
              <span className="adm-note">
                {publishedCategories.has(r.category) ? "Published · " : ""}
                {r.total} vote(s)
              </span>
            </div>
            {winnerBanner(r.category)}
            {r.rows.length === 0 ? (
              <p className="adm-empty">No approved candidates in this category.</p>
            ) : (
              <ResultPie
                rows={r.rows}
                winnerKeys={winnerKeysFor(r.category)}
                final={!!finalised(r.category)}
              />
            )}
          </div>
        ))}
      </>
    );
  }

  function renderSuggestions() {
    const filters = ["All", "Complaint", "Suggestion", "New Idea"];
    return (
      <>
        <div className="adm-tabs">
          {filters.map((f) => (
            <button
              key={f}
              className={feedbackFilter === f ? "active" : ""}
              onClick={() => setFeedbackFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="adm-card">
          <h2>Student Feedback ({filteredFeedback.length})</h2>
          {filteredFeedback.length === 0 ? (
            <p className="adm-empty">No feedback to show.</p>
          ) : (
            filteredFeedback.map((f) => (
              <div className="adm-feedback" key={f.id}>
                <div className="adm-application-top">
                  <div className="adm-application-info">
                    <strong>{f.topic}</strong>
                    <p>
                      {f.category} · from {f.studentNumber} · {fmt(f.submittedAt)}
                    </p>
                  </div>
                  {!readOnly && (
                    <button className="adm-danger" onClick={() => deleteFeedback(f.id)}>
                      Delete
                    </button>
                  )}
                </div>
                <p>{f.message}</p>
              </div>
            ))
          )}
        </div>
      </>
    );
  }

  function renderSupport() {
    return (
      <div className="adm-card">
        <h2>Support Requests ({support.length})</h2>
        {support.length === 0 ? (
          <p className="adm-empty">No support requests.</p>
        ) : (
          support
            .slice()
            .reverse()
            .map((s, i) => (
              <div className="adm-feedback" key={i}>
                <div className="adm-application-top">
                  <div className="adm-application-info">
                    <strong>{s.subject}</strong>
                    <p>
                      {s.category} · {fmt(s.submittedAt)}
                    </p>
                  </div>
                  <span className={`adm-badge ${String(s.priority).toLowerCase()}`}>
                    {s.priority}
                  </span>
                </div>
                <p>{s.description}</p>
              </div>
            ))
        )}
      </div>
    );
  }

  function renderSettings() {
    return (
      <div className="adm-card">
        <h2>Admin Settings</h2>
        <p className="adm-note">
          Data is stored in this browser (localStorage). These actions are permanent.
        </p>
        <div className="adm-row">
          <div>
            <strong>Reload data</strong>
            <p>Pick up votes and applications made in other tabs.</p>
          </div>
          <button onClick={reload}>Refresh</button>
        </div>
        <div className="adm-row">
          <div>
            <strong>Clear all votes</strong>
            <p>Removes voting history and lets students vote again.</p>
          </div>
          <button className="adm-danger" onClick={clearVotes}>Clear votes</button>
        </div>
        <div className="adm-row">
          <div>
            <strong>Clear feedback</strong>
            <p>Deletes all student suggestions and complaints.</p>
          </div>
          <button
            className="adm-danger"
            onClick={() => clearKey("kluFeedback", setFeedback, "feedback")}
          >
            Clear
          </button>
        </div>
        <div className="adm-row">
          <div>
            <strong>Clear support requests</strong>
            <p>Deletes all support tickets.</p>
          </div>
          <button
            className="adm-danger"
            onClick={() => clearKey("kluSupportRequests", setSupport, "support requests")}
          >
            Clear
          </button>
        </div>
        <div className="adm-row">
          <div>
            <strong>Clear activity log</strong>
            <p>Removes the list of student changes.</p>
          </div>
          <button
            className="adm-danger"
            onClick={() => clearKey("kluActivityLog", setActivity, "activity log")}
          >
            Clear
          </button>
        </div>
      </div>
    );
  }

  const content = {
    Overview: renderOverview,
    Activity: renderActivity,
    Elections: renderElections,
    Candidates: renderCandidates,
    Students: renderStudents,
    Results: renderResults,
    Suggestions: renderSuggestions,
    Support: renderSupport,
    Settings: renderSettings,
  }[readOnly ? "Results" : section]();

  return (
    <div className={`adm ${theme === "dark" ? "adm-dark" : ""}`}>
      <aside className="adm-sidebar">
        <div className="adm-sidebar-title">
          {readOnly ? "OBSERVER MENU" : "ADMIN MENU"}
        </div>
        {sections.map((s) => (
          <button
            key={s.name}
            className={section === s.name ? "active" : ""}
            onClick={() => setSection(s.name)}
          >
            <span>{s.icon}</span>
            {s.name}
            {s.name === "Candidates" && pendingCount > 0 && (
              <b className="adm-pill">{pendingCount}</b>
            )}
            {s.name === "Activity" && !readOnly && unread > 0 && (
              <b className="adm-pill">{unread}</b>
            )}
          </button>
        ))}
      </aside>

      <main className="adm-main">
        <div className="adm-header">
          <div>
            <p className="adm-eyebrow">
              {readOnly
                ? "KL UNIVERSITY • OBSERVER (READ ONLY)"
                : "KL UNIVERSITY • ADMINISTRATION"}
            </p>
            <h1>{readOnly ? "Results" : section}</h1>
            <p>Welcome, {adminName || (readOnly ? "Observer" : "Administrator")}!</p>
          </div>
          <div className="adm-header-actions">
            {onToggleTheme && (
              <button onClick={onToggleTheme}>
                {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
              </button>
            )}
            <button onClick={reload}>↻ Refresh</button>
            <button className="adm-danger" onClick={onLogout}>↪ Logout</button>
          </div>
        </div>

        {readOnly && (
          <div className="adm-readonly">
            Observer access. You can view election results only.
          </div>
        )}

        {content}
        {toast && <div className="adm-toast">{toast}</div>}
      </main>
    </div>
  );
}

function Stat({ icon, label, value }) {
  return (
    <div className="adm-stat">
      <span>{icon}</span>
      <h3>{label}</h3>
      <h2>{value}</h2>
    </div>
  );
}