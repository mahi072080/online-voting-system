import { useEffect, useState } from "react";
import "./App.css";
import "./StudentResults.css";
import "./LoginRoles.css";
import ResultPie from "./ResultPie";
import AdminPanel from "./AdminPanel";

const menuItems = [
  { name: "Dashboard", icon: "⌂", description: "Your election overview" },
  { name: "Explore Elections", icon: "🗳️", description: "Discover campus elections" },
{ name: "My Vote", icon: "✓", description: "Your voting history" },
  { name: "Results", icon: "📊", description: "Final election results" },
  { name: "Become a Candidate", icon: "＋", description: "Apply to represent students" },
  { name: "Suggestions", icon: "✉", description: "Share your ideas" },
  { name: "My Profile", icon: "♙", description: "Your student information" },
  { name: "Help & Support", icon: "?", description: "Get help and assistance" },
];

// Demo observer accounts (read-only). Add, remove or edit as you like.
const OBSERVER_ACCOUNTS = [
  {
    name: "Election Observer",
    email: "observer@kluniversity.in",
    password: "observer2026",
  },
  {
    name: "Ramesh Kumar",
    email: "ramesh.kumar@kluniversity.in",
    password: "ramesh@2026",
  },
  {
    name: "Lakshmi Narayan",
    email: "lakshmi.narayan@kluniversity.in",
    password: "lakshmi@2026",
  },
  {
    name: "Anitha Rao",
    email: "anitha.rao@kluniversity.in",
    password: "anitha@2026",
  },
  {
    name: "Suresh Babu",
    email: "suresh.babu@kluniversity.in",
    password: "suresh@2026",
  },
];

// One-time sample: a finished, published College Council election with sample
// votes, so the final result and winner show on the admin, student and
// observer pages. Delete the "(Sample)" election from the admin panel anytime.
function ensureSampleResult(elections) {
  if (localStorage.getItem("kluSampleResultV2")) return elections;

  const electionName = "College Council Election (Sample)";
  const now = Date.now();

  // Replace the earlier Education sample, and move the starter elections
  // away from College Council so that category has one finished election.
  let list = elections
    .filter((e) => e.name !== "Education Council Election (Sample)")
    .map((e) => {
      if (e.id === 1001 && e.name === "College Council Election") {
        return {
          ...e,
          name: "Sports Representative Election",
          category: "Sports",
        };
      }
      if (e.id === 1002 && e.name === "Sports Representative Election") {
        return { ...e, name: "Cultural Fest Election", category: "Cultural" };
      }
      return e;
    });

  const sampleVotes = [
    ...Array(8).fill({
      candidateName: "Ananya Reddy",
      candidatePosition: "President",
    }),
    ...Array(4).fill({
      candidateName: "arava sharma",
      candidatePosition: "Vice President",
    }),
  ].map((vote, index) => ({
    voterId: `SAMPLE-${String(index + 1).padStart(2, "0")}`,
    voterName: "",
    electionName,
    category: "College Council",
    candidateName: vote.candidateName,
    candidatePosition: vote.candidatePosition,
    votingDate: new Date(now - (index + 1) * 3600000).toISOString(),
    status: "Recorded",
  }));

  let history = [];
  try {
    history = JSON.parse(localStorage.getItem("kluVotingHistory") || "[]");
  } catch {
    history = [];
  }
  history = history.filter(
    (vote) => !String(vote.voterId).startsWith("SAMPLE-")
  );
  localStorage.setItem(
    "kluVotingHistory",
    JSON.stringify([...history, ...sampleVotes])
  );
  localStorage.setItem("kluSampleResultV2", "true");

  return [
    ...list,
    {
      id: 1003,
      name: electionName,
      category: "College Council",
      status: "Closed",
      resultsPublished: true,
      publishedAt: new Date().toISOString(),
      winners: [{ name: "Ananya Reddy", position: "President", count: 8 }],
      totalVotes: 12,
      createdAt: new Date().toISOString(),
    },
  ];
}

// Records what students do so the admin panel can show it.
function logActivity(type, text) {
  try {
    const log = JSON.parse(localStorage.getItem("kluActivityLog") || "[]");
    log.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      studentId: sessionStorage.getItem("kluStudent") || "Unknown",
      text,
      at: new Date().toISOString(),
    });
    localStorage.setItem("kluActivityLog", JSON.stringify(log.slice(-300)));
  } catch {
    /* logging must never break the app */
  }
}

function App() {
  
const demoCandidates = [
  {
    id: "DEMO001",
    fullName: "Ananya Reddy",
    studentId: "DEMO25001",
    department: "CSE",
    year: "3rd Year",
    category: "College Council",
    position: "President",
    introduction:
      "I am Ananya Reddy, a third-year Computer Science student who believes that a strong college community begins with active student participation. I enjoy working with people, understanding their concerns, and finding practical ways to improve campus life.",
    manifesto:
      "My vision is to build a more connected, transparent, and student-friendly campus where every student feels represented. I want to encourage open communication between students and university representatives, improve awareness of campus activities, and make student participation an important part of decision-making.",
    priorities: [
      "Create regular opportunities for students to share feedback and concerns.",
      "Improve communication about campus events, activities, and important announcements.",
      "Encourage collaboration between departments and student communities.",
      "Promote transparency in student council activities and initiatives."
    ],
    campaignMessage:
      "I am not promising overnight changes. I am promising to listen carefully, communicate honestly, and work consistently on the concerns students bring forward. I believe leadership means representing everyone, not just a few voices. If elected, I will work to make student participation meaningful and accessible.",
    photo: "/candidate-photos/candidate1.jpg",
    status: "Approved",
  },
  {
    id: "DEMO002",
    fullName: "arava sharma",
    studentId: "DEMO25002",
    department: "ECE",
    year: "2nd Year",
    category: "College Council",
    position: "Vice President",
    introduction:
      "I am Arava sharma, a second-year Electronics and Communication Engineering student. I enjoy organizing activities, collaborating with classmates, and bringing different student perspectives together. I believe every student should have an opportunity to contribute to college life.",
    manifesto:
      "My goal is to support an inclusive and approachable student council. I want to encourage student leadership, improve coordination between student representatives, and make it easier for students to participate in college initiatives regardless of their department or year.",
    priorities: [
      "Encourage student-led initiatives and collaborative activities.",
      "Build stronger communication between class representatives and the council.",
      "Promote participation from students across all departments.",
      "Support the planning of useful campus engagement activities."
    ],
    campaignMessage:
      "A good student council should be approachable, responsible, and open to new ideas. I want students to feel comfortable sharing suggestions and participating in decisions that affect their college experience. Together, we can create a more active and welcoming campus community.",
    photo: "/candidate-photos/candidate2.jpg",
    status: "Approved",
  },
  {
    id: "DEMO003",
    fullName: "diya nair",
    studentId: "DEMO25003",
    department: "CSE",
    year: "3rd Year",
    category: "Education",
    position: "Education Representative",
    introduction:
      "I am diya nair, a third-year Computer Science student with a strong interest in academic development and collaborative learning. I believe students learn best when they have access to clear information, helpful academic resources, and opportunities to learn from one another.",
    manifesto:
      "I want to encourage a learning environment where students can access academic guidance and participate in knowledge-sharing activities. My focus is on understanding common academic difficulties and communicating student feedback constructively to the appropriate representatives.",
    priorities: [
      "Encourage peer-learning groups and subject discussion sessions.",
      "Improve awareness of academic resources and learning opportunities.",
      "Collect student feedback about common academic challenges.",
      "Promote workshops and knowledge-sharing activities."
    ],
    campaignMessage:
      "Academic growth should not be limited to classroom hours. Students should have opportunities to ask questions, share knowledge, and learn together. I want to represent student academic concerns responsibly and work towards making learning resources easier to discover and use.",
    photo: "/candidate-photos/candidate3.jpg",
    status: "Approved",
  },
  {
    id: "DEMO004",
    fullName: "Rohan Verma",
    studentId: "DEMO25004",
    department: "ECE",
    year: "2nd Year",
    category: "Education",
    position: "Academic Coordinator",
    introduction:
      "I am Rohan verma, a second-year Electronics and Communication Engineering student who values organization, communication, and continuous learning. I believe students benefit when academic information is shared clearly and their feedback is heard.",
    manifesto:
      "My vision is to strengthen communication around academic activities and encourage a supportive learning culture. I want to help students stay informed about learning opportunities, academic events, workshops, and available support resources.",
    priorities: [
      "Encourage clear communication about academic activities and schedules.",
      "Promote student participation in academic workshops and seminars.",
      "Create opportunities for students to exchange study resources.",
      "Share recurring academic feedback with the relevant representatives."
    ],
    campaignMessage:
      "Every student deserves a learning environment where questions are welcomed and information is accessible. I want to be an approachable representative who listens to academic concerns and works with students and relevant university representatives to communicate them effectively.",
    photo: "/candidate-photos/candidate4.jpg",
    status: "Approved",
  },
  {
    id: "DEMO005",
    fullName: "Meera Patel",
    studentId: "DEMO25005",
    department: "ME",
    year: "3rd Year",
    category: "Sports",
    position: "Sports Captain",
    introduction:
      "I am Meera patel, a third-year Mechanical Engineering student who believes sports help develop teamwork, discipline, confidence, and a strong sense of community. I enjoy participating in group activities and encouraging students to explore their interests.",
    manifesto:
      "My goal is to encourage wider participation in sports and make campus sporting activities more welcoming. I want to support better communication about sports events, encourage teamwork across departments, and help students discover opportunities to participate.",
    priorities: [
      "Promote participation in inter-department sports activities.",
      "Improve awareness of upcoming tournaments and sporting events.",
      "Encourage beginners to participate alongside experienced players.",
      "Collect student feedback about sports facilities and activities."
    ],
    campaignMessage:
      "Sports should be an opportunity for everyone to participate, learn, and enjoy teamwork. Whether someone is an experienced player or a beginner, their interest deserves encouragement. I want to represent sports enthusiasts and help build an energetic sporting culture on campus.",
    photo: "/candidate-photos/candidate5.jpg",
    status: "Approved",
  },
  {
    id: "DEMO006",
    fullName: "arjun kumar",
    studentId: "DEMO25006",
    department: "CSE",
    year: "2nd Year",
    category: "Sports",
    position: "Sports Representative",
    introduction:
      "I am arjun kumar, a second-year Computer Science student who believes physical activities and teamwork are important parts of student life. I enjoy collaborative activities and want to encourage more students to explore sports and recreation.",
    manifesto:
      "I want to support a sports environment that is inclusive, active, and accessible to students from different departments. My focus is on encouraging participation, collecting feedback, and helping students stay informed about sporting opportunities.",
    priorities: [
      "Encourage more recreational and beginner-friendly sports activities.",
      "Promote equal opportunities for participation across departments.",
      "Help students discover sports clubs and campus events.",
      "Gather suggestions about sports activities and facilities."
    ],
    campaignMessage:
      "Talent deserves encouragement, but participation deserves just as much importance. I want students to feel welcome whether they play competitively or simply enjoy being active. I will listen to student suggestions and work towards a more engaging sports community.",
    photo: "/candidate-photos/candidate6.jpg",
    status: "Approved",
  },
  {
    id: "DEMO007",
    fullName: "Ishita Rao",
    studentId: "DEMO25007",
    department: "ECE",
    year: "3rd Year",
    category: "Cultural",
    position: "Cultural Secretary",
    introduction:
      "I am Ishita Rao, a third-year Electronics and Communication Engineering student who enjoys creativity, cultural activities, and bringing people together. I believe campus life becomes more memorable when students have opportunities to express their interests and talents.",
    manifesto:
      "My vision is to encourage a vibrant and inclusive cultural environment. I want to support student creativity, promote participation in cultural events, and create opportunities for students to showcase different interests, traditions, and talents.",
    priorities: [
      "Encourage cultural events and creative student showcases.",
      "Promote participation from different departments and student groups.",
      "Support music, dance, art, literature, and other creative interests.",
      "Encourage inclusive celebrations and collaborative event planning."
    ],
    campaignMessage:
      "Every student has something unique to contribute to campus culture. I want to help create opportunities where creativity is appreciated and students feel confident participating. My aim is to make cultural activities more engaging, welcoming, and memorable.",
    photo: "/candidate-photos/candidate7.jpg",
    status: "Approved",
  },
  {
    id: "DEMO008",
    fullName: "Karthik Reddy",
    studentId: "DEMO25008",
    department: "CSE",
    year: "2nd Year",
    category: "Cultural",
    position: "Cultural Representative",
    introduction:
      "I am Karthik Reddy, a second-year Computer Science student interested in creative expression, event coordination, and student collaboration. I believe cultural activities help students connect beyond classrooms and develop confidence.",
    manifesto:
      "I want to encourage more opportunities for students to participate in creative and cultural activities throughout the academic year. My focus is on making events accessible, communicating opportunities clearly, and supporting students who want to showcase their talents.",
    priorities: [
      "Promote student talent showcases and creative competitions.",
      "Encourage participation from students who are new to cultural activities.",
      "Improve awareness of cultural events and registration opportunities.",
      "Support teamwork between student organizers and participants."
    ],
    campaignMessage:
      "A campus becomes more lively when students are encouraged to express themselves. I want to help create an environment where everyone can explore their creativity, participate without hesitation, and feel appreciated for their contribution.",
    photo: "/candidate-photos/candidate8.jpg",
    status: "Approved",
  },
  {
    id: "DEMO009",
    fullName: "Sana Khan",
    studentId: "DEMO25009",
    department: "CE",
    year: "3rd Year",
    category: "Student Welfare",
    position: "Student Welfare Representative",
    introduction:
      "I am Sana Khan, a third-year Civil Engineering student who believes student welfare begins with listening, respect, and accessible support. I value empathy, responsible communication, and creating a campus environment where students feel comfortable raising concerns.",
    manifesto:
      "My goal is to represent student welfare concerns and encourage awareness of available campus support resources. I want to promote respectful communication, improve awareness of student support channels, and help ensure that student feedback reaches the appropriate people.",
    priorities: [
      "Improve awareness of available student support resources.",
      "Encourage students to communicate welfare concerns through appropriate channels.",
      "Promote a respectful, inclusive, and supportive campus environment.",
      "Collect feedback about common student welfare challenges."
    ],
    campaignMessage:
      "Student welfare is about making sure people feel heard, respected, and supported. I want to be an approachable representative who takes concerns seriously, communicates responsibly, and helps students find the right support channels when they need them.",
    photo: "/candidate-photos/candidate9.jpg",
    status: "Approved",
  },
  {
    id: "DEMO010",
    fullName: "Vikram Singh",
    studentId: "DEMO25010",
    department: "CSE",
    year: "2nd Year",
    category: "Student Welfare",
    position: "Student Support Coordinator",
    introduction:
      "I am Vikram Singh, a second-year Computer Science student who believes a supportive campus helps students participate and grow with confidence. I am interested in student engagement, communication, and making useful information easier to access.",
    manifesto:
      "I want to encourage a more informed and supportive student community. My focus is on improving awareness of student support options, encouraging constructive feedback, and helping students understand where to find assistance for common campus-related concerns.",
    priorities: [
      "Share information about student support services and contact channels.",
      "Encourage constructive communication about campus concerns.",
      "Promote awareness of student engagement and support initiatives.",
      "Help students find relevant information more easily."
    ],
    campaignMessage:
      "A supportive college experience depends on students knowing where to find help and feeling comfortable asking questions. I want to contribute by listening, sharing useful information, and representing student concerns with responsibility and respect.",
    photo: "/candidate-photos/candidate10.jpg",
    status: "Approved",
  },
];

  const [page, setPage] = useState("home");
  const [activeSection, setActiveSection] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [theme, setTheme] = useState(
    () => localStorage.getItem("kluTheme") || "light"
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [captcha, setCaptcha] = useState("KLU7X");
  const [captchaInput, setCaptchaInput] = useState("");

  // Observer login (separate from admin)
  const [observerName, setObserverName] = useState("");
  const [observerEmail, setObserverEmail] = useState("");
  const [observerPassword, setObserverPassword] = useState("");
  const [observerCaptcha, setObserverCaptcha] = useState("OBS4K");
  const [observerCaptchaInput, setObserverCaptchaInput] = useState("");

  const [showLoginSuccess, setShowLoginSuccess] = useState(false);
  const [showNotificationPrompt, setShowNotificationPrompt] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  // Suggestions state
  const [feedbackCategory, setFeedbackCategory] = useState("");
  const [feedbackTopic, setFeedbackTopic] = useState("");
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  // Candidate Application State
 // My Profile
const [profileData, setProfileData] = useState(() => {
  const studentId = String(
    sessionStorage.getItem("kluStudent") || ""
  );

  const defaultProfile = {
    fullName: "",
    department: "",
    year: "",
    phone: "",
    bio: "",
    photo: "",
  };

  try {
    return JSON.parse(
      localStorage.getItem(`kluStudentProfile_${studentId}`)
    ) || defaultProfile;
  } catch {
    return defaultProfile;
  }
});


const [profileEditMode, setProfileEditMode] = useState(false);
const [profileSaved, setProfileSaved] = useState(false);
// Explore Elections
const [showOngoingElections, setShowOngoingElections] = useState(false);
const [showUpcomingElections, setShowUpcomingElections] = useState(false);
const [selectedElection, setSelectedElection] = useState(null); 
// Admin Election Management
const [managedElections, setManagedElections] = useState(() => {
  try {
    let list = JSON.parse(
      localStorage.getItem("kluManagedElections") || "[]"
    );

    // First run only: start with one Ongoing and one Upcoming election.
    if (list.length === 0 && !localStorage.getItem("kluElectionsSeeded")) {
      list = [
        {
          id: 1001,
          name: "Sports Representative Election",
          category: "Sports",
          status: "Ongoing",
          createdAt: new Date().toISOString(),
        },
        {
          id: 1002,
          name: "Cultural Fest Election",
          category: "Cultural",
          status: "Upcoming",
          createdAt: new Date().toISOString(),
        },
      ];
      localStorage.setItem("kluElectionsSeeded", "true");
    }

    list = ensureSampleResult(list);
    localStorage.setItem("kluManagedElections", JSON.stringify(list));
    return list;
  } catch {
    return [];
  }
});
const [selectedCategory, setSelectedCategory] = useState("");
const [selectedCandidate, setSelectedCandidate] = useState(null);
const [votedCategories, setVotedCategories] = useState(() => {
  return JSON.parse(localStorage.getItem("kluVotedCategories") || "{}");
});
useEffect(() => {
  // Other laptops changed shared data: refresh what students see.
  const reload = () => {
    try {
      setManagedElections(JSON.parse(localStorage.getItem("kluManagedElections") || "[]"));
      setVotedCategories(JSON.parse(localStorage.getItem("kluVotedCategories") || "{}"));
    } catch {}
  };
  window.addEventListener("klu-sync", reload);
  return () => window.removeEventListener("klu-sync", reload);
}, []);
const [showVoteConfirm, setShowVoteConfirm] = useState(false);
const [showVoteSuccess, setShowVoteSuccess] = useState(false);
const [showAlreadyVoted, setShowAlreadyVoted] = useState(false);
const handleProfileChange = (field, value) => {
  setProfileData((prev) => ({
    ...prev,
    [field]: value,
  }));
};

const saveProfile = () => {
  const studentId = String(
    sessionStorage.getItem("kluStudent") || ""
  );

  if (!studentId) {
    alert("Please log in again.");
    return;
  }

  let previous = {};
  try {
    previous =
      JSON.parse(localStorage.getItem(`kluStudentProfile_${studentId}`)) || {};
  } catch {
    previous = {};
  }

  localStorage.setItem(
    `kluStudentProfile_${studentId}`,
    JSON.stringify(profileData)
  );

  const fieldLabels = {
    fullName: "name",
    department: "department",
    year: "year",
    phone: "phone number",
    bio: "about me",
    photo: "photo",
  };
  const changedFields = Object.keys(fieldLabels)
    .filter((key) => (previous[key] || "") !== (profileData[key] || ""))
    .map((key) => fieldLabels[key]);

  if (changedFields.length > 0) {
    logActivity("profile", `updated profile (${changedFields.join(", ")})`);
  }

  setProfileEditMode(false);
  setProfileSaved(true);

  setTimeout(() => {
    setProfileSaved(false);
  }, 3000);
};
 const [candidateForm, setCandidateForm] = useState({
    fullName: "",
    studentId: sessionStorage.getItem("kluStudent") || "",
    department: "",
    year: "",
    category: "",
    position: "",
    manifesto: "",
    campaignMessage: "",
    declaration: false,
  });

  const [candidatePhoto, setCandidatePhoto] = useState("");
  const [candidatePhotoName, setCandidatePhotoName] = useState("");
  const [candidateError, setCandidateError] = useState("");
  const [candidateSubmitted, setCandidateSubmitted] = useState(false);


  // Chatbot state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const [chatMessages, setChatMessages] = useState([
    {
      sender: "bot",
      text: "Hello! Welcome to KLU Elections. I'm your virtual assistant. How can I help you today?",
    },
  ]);
  const [chatTyping, setChatTyping] = useState(false);

  useEffect(() => {
    localStorage.setItem("kluTheme", theme);
  }, [theme]);

  function goTo(nextPage) {
    setMessage("");
    setPage(nextPage);
  }

  function studentLogin(e) {
    e.preventDefault();

    const regNo = email.split("@")[0];

    if (
      email === `${regNo}@kluniversity.in` &&
      /^\d{10}$/.test(regNo) &&
      Number(regNo) >= 2500039020 &&
      Number(regNo) <= 2500039110 &&
      password === regNo
    ) {
      sessionStorage.setItem("kluStudent", regNo);
      logActivity("login", "logged in");
      try {
        setManagedElections(
          JSON.parse(localStorage.getItem("kluManagedElections") || "[]")
        );
      } catch {
        setManagedElections([]);
      }
      const savedProfile = localStorage.getItem(
  `kluStudentProfile_${regNo}`
);

setProfileData(
  savedProfile
    ? JSON.parse(savedProfile)
    : {
        fullName: "",
        department: "",
        year: "",
        phone: "",
        bio: "",
        photo: "",
      }
);
      setCandidateForm((previous) => ({ ...previous, studentId: regNo }));
      setActiveSection("Dashboard");
      setPage("dashboard");
      setShowLoginSuccess(true);
      setShowNotificationPrompt(false);
      setMessage("");
    } else {
      setMessage("Invalid demo email or password. Please try again.");
    }
  }

  function continueToNotifications() {
    setShowLoginSuccess(false);
    setShowNotificationPrompt(true);
  }

  async function enableNotifications() {
    if (!("Notification" in window)) {
      alert("Your browser does not support notifications.");
      setShowNotificationPrompt(false);
      return;
    }

    try {
      await Notification.requestPermission();
    } catch {
      alert("Notification permission could not be requested.");
    }

    setShowNotificationPrompt(false);
  }

  function adminLogin(e) {
    e.preventDefault();

    if (
      adminName === "Panuganti Mahesh" &&
      adminEmail === "2500039076@kluniversity.in" &&
      adminPassword === "2500039076" &&
      captchaInput.toUpperCase() === captcha
    ) {
      sessionStorage.setItem("kluAdmin", "true");
      setMessage("");
      setPage("adminDashboard");
    } else {
      setMessage("Invalid admin details or CAPTCHA.");
    }
  }

  function observerLogin(e) {
    e.preventDefault();

    const matchedObserver = OBSERVER_ACCOUNTS.find(
      (account) =>
        account.name.toLowerCase() === observerName.trim().toLowerCase() &&
        account.email.toLowerCase() === observerEmail.trim().toLowerCase() &&
        account.password === observerPassword
    );

    if (
      matchedObserver &&
      observerCaptchaInput.toUpperCase() === observerCaptcha
    ) {
      setObserverName(matchedObserver.name);
      sessionStorage.setItem("kluObserver", "true");
      setMessage("");
      setPage("observerDashboard");
    } else {
      setMessage("Invalid observer details or CAPTCHA.");
    }
  }

  function refreshObserverCaptcha() {
    setObserverCaptcha(
      Math.random().toString(36).substring(2, 7).toUpperCase()
    );
    setObserverCaptchaInput("");
  }

  function refreshCaptcha() {
    setCaptcha(Math.random().toString(36).substring(2, 7).toUpperCase());
    setCaptchaInput("");
  }

  function logout() {
    sessionStorage.removeItem("kluStudent");
    setShowLogoutConfirm(false);
    setShowLoginSuccess(false);
    setShowNotificationPrompt(false);
    setEmail("");
    setPassword("");
    setActiveSection("Dashboard");
    setPage("home");
  }

  function selectSection(section) {
    setActiveSection(section);
    setSidebarOpen(false);
    setFeedbackSubmitted(false);
  }

  // Submit Suggestions
  function submitFeedback(e) {
    e.preventDefault();

    const topic = feedbackTopic.trim();
    const details = feedbackText.trim();

    if (!feedbackCategory || topic.length < 3 || details.length < 10) {
      return;
    }

    const submission = {
      id: `KLU-${Date.now()}`,
      studentNumber: sessionStorage.getItem("kluStudent") || "Demo Student",
      category: feedbackCategory,
      topic: topic,
      message: details,
      submittedAt: new Date().toISOString(),
    };

    let savedFeedback = [];

    try {
      savedFeedback = JSON.parse(
        localStorage.getItem("kluFeedback") || "[]"
      );

      if (!Array.isArray(savedFeedback)) {
        savedFeedback = [];
      }
    } catch {
      savedFeedback = [];
    }

    savedFeedback.push(submission);
    localStorage.setItem("kluFeedback", JSON.stringify(savedFeedback));

    logActivity(
      "feedback",
      `submitted a ${feedbackCategory.toLowerCase()}: ${topic}`
    );
    setFeedbackSubmitted(true);
  }

  function submitAnotherFeedback() {
    setFeedbackCategory("");
    setFeedbackTopic("");
    setFeedbackText("");
    setFeedbackSubmitted(false);
  }

// Handle changes in candidate form fields
const handleCandidateChange = (e) => {
  const { name, value, type, checked } = e.target;

  setCandidateForm((previous) => ({
    ...previous,
    [name]: type === "checkbox" ? checked : value,
  }));
};

// Handle mandatory profile photo upload
const handleCandidatePhoto = (e) => {
  const file = e.target.files[0];

  if (!file) return;

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    setCandidateError("Please upload a JPG, PNG, or WEBP image.");
    e.target.value = "";
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    setCandidateError("Profile photo must be smaller than 2 MB.");
    e.target.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onloadend = () => {
    setCandidatePhoto(reader.result);
    setCandidatePhotoName(file.name);
    setCandidateError("");
  };

  reader.onerror = () => {
    setCandidateError("Unable to read the selected image. Please try again.");
  };

  reader.readAsDataURL(file);
};

// Submit candidate application
const submitCandidateApplication = (e) => {
  e.preventDefault();

  if (!candidatePhoto) {
    setCandidateError("Profile photo is mandatory. Please upload your photo.");
    return;
  }

  if (!candidateForm.fullName.trim() ||
      !candidateForm.studentId.trim() ||
      !candidateForm.department ||
      !candidateForm.year ||
      !candidateForm.category ||
      !candidateForm.position ||
      !candidateForm.manifesto.trim() ||
      !candidateForm.campaignMessage.trim()) {
    setCandidateError("Please complete all required fields.");
    return;
  }

  if (!candidateForm.declaration) {
    setCandidateError("Please accept the declaration before submitting.");
    return;
  }

  try {
    const applications = JSON.parse(
      localStorage.getItem("kluCandidateApplications") || "[]"
    );

    const alreadyApplied = applications.some(
      (application) =>
        application.studentId === candidateForm.studentId.trim() &&
        application.category === candidateForm.category &&
        application.position === candidateForm.position
    );

    if (alreadyApplied) {
      setCandidateError(
        "You have already submitted an application for this position."
      );
      return;
    }

    const newApplication = {
      id: Date.now(),
      ...candidateForm,
      fullName: candidateForm.fullName.trim(),
      studentId: candidateForm.studentId.trim(),
      manifesto: candidateForm.manifesto.trim(),
      campaignMessage: candidateForm.campaignMessage.trim(),
      photo: candidatePhoto,
      photoName: candidatePhotoName,
      status: "Pending",
      submittedAt: new Date().toISOString(),
    };

    applications.push(newApplication);

    localStorage.setItem(
      "kluCandidateApplications",
      JSON.stringify(applications)
    );

    logActivity(
      "application",
      `applied for ${newApplication.position} (${newApplication.category})`
    );
    setCandidateSubmitted(true);
    setCandidateError("");
  } catch (error) {
    setCandidateError(
      "Unable to save your application. Please try again."
    );
  }
};

  // Chatbot message handling
  function sendChatMessage(e) {
    e.preventDefault();

    const message = chatMessage.trim();

    if (!message || chatTyping) return;

    const userMessage = {
      sender: "user",
      text: message,
    };

    setChatMessages((previous) => [...previous, userMessage]);
    setChatMessage("");
    setChatTyping(true);

    const question = message.toLowerCase();

    let reply =
      "I'm sorry, I couldn't understand that question. Please try asking about voting, login, elections or candidate registration.";

    if (question.includes("vote") || question.includes("voting")) {
      reply =
        "To vote, log in using your student account, open Explore Elections, select an active election and follow the voting instructions.";
    } else if (
      question.includes("candidate") ||
      question.includes("apply")
    ) {
      reply =
        "To become a candidate, open the Become a Candidate section in your dashboard and check the available election requirements.";
    } else if (
      question.includes("login") ||
      question.includes("password")
    ) {
      reply =
        "Please use your registered KL University email and student password to log in. If you still have trouble, raise a support request.";
    } else if (question.includes("election")) {
      reply =
        "You can explore available elections through the Explore Elections section of your dashboard.";
    } else if (
      question.includes("help") ||
      question.includes("support")
    ) {
      reply =
        "You can visit Help & Support to read FAQs, contact support or raise a support request.";
    } else if (
      question.includes("hello") ||
      question.includes("hi")
    ) {
      reply =
        "Hello! Welcome to KLU Elections. What would you like help with?";
    }

    setTimeout(() => {
      setChatMessages((previous) => [
        ...previous,
        { sender: "bot", text: reply },
      ]);
      setChatTyping(false);
    }, 700);
  }

  const studentNumber = sessionStorage.getItem("kluStudent");

  return (
    <div className={`app ${theme === "dark" ? "dark-theme" : ""}`}>
      <header className="header">
        <div className="brand">
          <img src="/klu-logo1.jpg" alt="KL University Logo" />
          <span>
            KLU <strong>Elections</strong>
          </span>
        </div>

        {(page === "dashboard" ||
          page === "adminDashboard" ||
          page === "observerDashboard") && (
          <div className="header-actions">
            <button
              className="theme-btn"
              onClick={() =>
                setTheme(theme === "light" ? "dark" : "light")
              }
              title="Change theme"
            >
              {theme === "light" ? "🌙 Dark" : "☀️ Light"}
            </button>

            {page === "dashboard" && (
              <button
                className="logout-btn"
                onClick={() => setShowLogoutConfirm(true)}
              >
                ↪ Logout
              </button>
            )}
          </div>
        )}

        {page !== "home" &&
          page !== "dashboard" &&
          page !== "adminDashboard" &&
          page !== "observerDashboard" && (
          <button className="home-link" onClick={() => goTo("home")}>
            Home
          </button>
        )}
      </header>

      {/* HOME PAGE */}
      {page === "home" && (
        <main className="hero">
          <div className="hero-content">
            <p className="eyebrow">
              KL UNIVERSITY • STUDENT ELECTIONS
            </p>
            <h1>
              Your Voice.
              <br />
              Your Choice.
            </h1>
            <p className="hero-description">
              Every vote matters. Make your voice heard and help shape
              the future of your campus.
            </p>
            <button
              className="primary-btn"
              onClick={() => goTo("roles")}
            >
              Get Started →
            </button>
          </div>

          <div className="hero-visual">
            <div className="vote-card">
              <div className="vote-icon">✓</div>
              <h2>Make Your Vote Count</h2>
              <p>One campus. Many voices. One choice.</p>
              <div className="vote-lines">
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        </main>
      )}

      {/* ROLE SELECTION */}
      {page === "roles" && (
        <main className="roles-page">
          <p className="eyebrow">KL UNIVERSITY • STUDENT ELECTIONS</p>
          <h1>Choose how you want to sign in</h1>
          <div className="roles-grid">
            <button className="role-card" onClick={() => goTo("student")}>
              <span className="role-icon">🎓</span>
              <strong>Student</strong>
              <span>Vote, apply as a candidate and view results</span>
              <em>Sign in →</em>
            </button>
            <button className="role-card" onClick={() => goTo("admin")}>
              <span className="role-icon">🛡️</span>
              <strong>Admin</strong>
              <span>Manage elections, candidates and results</span>
              <em>Sign in →</em>
            </button>
            <button className="role-card" onClick={() => goTo("observer")}>
              <span className="role-icon">👁️</span>
              <strong>Observer</strong>
              <span>View the election results only</span>
              <em>Sign in →</em>
            </button>
          </div>
          <button className="text-btn back-btn" onClick={() => goTo("home")}>
            ← Back to Home
          </button>
        </main>
      )}

      {/* STUDENT LOGIN */}
      {page === "student" && (
        <main className="login-layout">
          <section className="login-visual">
            <div className="big-check">✓</div>
            <h1>
              Your Voice.
              <br />
              Your Choice.
            </h1>
            <p>
              Participate in campus elections and choose your representatives.
            </p>
          </section>

          <section className="login-form-area">
            <div className="form-card">
              <p className="eyebrow">STUDENT PORTAL</p>
              <h1>Welcome Back!</h1>
              <p className="muted">
                Sign in using your university credentials.
              </p>

              <form onSubmit={studentLogin}>
                <label>College Email</label>
                <input
                  type="email"
                  placeholder="Example: 2500039020@kluniversity.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <label>Password</label>
                <input
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  className="primary-btn full-btn"
                  type="submit"
                >
                  Sign In →
                </button>
              </form>

              {message && <p className="message">{message}</p>}

              <button
                className="text-btn back-btn"
                onClick={() => goTo("roles")}
              >
                ← Back to Role Selection
              </button>
            </div>
          </section>
        </main>
      )}

      {/* OBSERVER LOGIN */}
      {page === "observer" && (
        <main className="admin-layout">
          <div className="form-card admin-card">
            <p className="eyebrow">READ-ONLY ACCESS</p>
            <h1>Observer Login</h1>
            <p className="muted">
              Observers can view elections, results and activity, but cannot
              change anything.
            </p>

            <form onSubmit={observerLogin}>
              <label>Observer Name</label>
              <input
                value={observerName}
                onChange={(e) => setObserverName(e.target.value)}
                placeholder="Enter observer name"
                required
              />

              <label>Official Email</label>
              <input
                type="email"
                value={observerEmail}
                onChange={(e) => setObserverEmail(e.target.value)}
                placeholder="Enter official email"
                required
              />

              <label>Password</label>
              <input
                type="password"
                value={observerPassword}
                onChange={(e) => setObserverPassword(e.target.value)}
                placeholder="Enter password"
                required
              />

              <label>CAPTCHA</label>
              <div className="captcha-row">
                <span className="captcha">{observerCaptcha}</span>
                <button
                  type="button"
                  className="refresh-btn"
                  onClick={refreshObserverCaptcha}
                >
                  ↻ Refresh
                </button>
              </div>

              <input
                value={observerCaptchaInput}
                onChange={(e) => setObserverCaptchaInput(e.target.value)}
                placeholder="Enter CAPTCHA"
                required
              />

              <button className="primary-btn full-btn" type="submit">
                Secure Login →
              </button>
            </form>

            {message && <p className="message">{message}</p>}

            <button
              className="text-btn back-btn"
              onClick={() => goTo("roles")}
            >
              ← Back to Role Selection
            </button>
          </div>
        </main>
      )}

      {/* ADMIN LOGIN */}
      {page === "admin" && (
        <main className="admin-layout">
          <div className="form-card admin-card">
            <p className="eyebrow">RESTRICTED ACCESS</p>
            <h1>Administrator Login</h1>
            <p className="muted">
              Authorized university administrators only.
            </p>

            <form onSubmit={adminLogin}>
              <label>Administrator Name</label>
              <input
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                placeholder="Enter administrator name"
                required
              />

              <label>Official Email</label>
              <input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="Enter official email"
                required
              />

              <label>Password</label>
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Enter password"
                required
              />

              <label>CAPTCHA</label>
              <div className="captcha-row">
                <span className="captcha">{captcha}</span>
                <button
                  type="button"
                  className="refresh-btn"
                  onClick={refreshCaptcha}
                >
                  ↻ Refresh
                </button>
              </div>

              <input
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value)}
                placeholder="Enter CAPTCHA"
                required
              />

              <button
                className="primary-btn full-btn"
                type="submit"
              >
                Secure Login →
              </button>
            </form>

            {message && <p className="message">{message}</p>}

            <button
              className="text-btn back-btn"
              onClick={() => goTo("roles")}
            >
              ← Back to Role Selection
            </button>
          </div>
        </main>
      )}

{/* ADMIN DASHBOARD */}
{page === "adminDashboard" && (
  <AdminPanel
    adminName={adminName}
    demoCandidates={demoCandidates}
    theme={theme}
    onLogout={() => {
      sessionStorage.removeItem("kluAdmin");
      setMessage("");
      setPage("home");
    }}
  />
)}

{/* OBSERVER DASHBOARD (read only) */}
{page === "observerDashboard" && (
  <AdminPanel
    readOnly
    adminName={observerName}
    demoCandidates={demoCandidates}
    theme={theme}
    onLogout={() => {
      sessionStorage.removeItem("kluObserver");
      setMessage("");
      setPage("home");
    }}
  />
)}

      {/* STUDENT DASHBOARD */}
      {page === "dashboard" && (
        <div className="dashboard-layout">
          <aside
            className={`sidebar ${
              sidebarOpen ? "sidebar-open" : "sidebar-closed"
            }`}
          >
            <div className="sidebar-heading">
              <span>STUDENT MENU</span>
            </div>

            <nav>
              {menuItems.map((item) => (
                <button
                  key={item.name}
                  className={`nav-item ${
                    activeSection === item.name ? "active" : ""
                  }`}
                  onClick={() => selectSection(item.name)}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span>{item.name}</span>
                </button>
              ))}
            </nav>

            <div className="sidebar-footer">
              <span className="online-dot"></span>
              Student Portal
            </div>
          </aside>

          <main className="dashboard-main">
            <div className="dashboard-topbar">
              <button
                className="menu-btn"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label="Toggle sidebar"
              >
                ☰
              </button>

              <span className="topbar-title">{activeSection}</span>

              <span className="student-id">
                ID: {studentNumber || "Demo Student"}
              </span>
            </div>

            <div className="dashboard-content">
              {/* DASHBOARD SECTION */}
              {activeSection === "Dashboard" ? (
                <>
                  <div className="dashboard-welcome">
                    <p className="eyebrow">STUDENT DASHBOARD</p>
                    <h1>Welcome back! 👋</h1>
                    <p>
                      Your voice matters. Explore elections and make your choice.
                    </p>
                  </div>

                  <div className="dashboard-stats">
                    <button
                      className="stat-card"
                      onClick={() => selectSection("Explore Elections")}
                    >
                      <span className="stat-icon">🗳️</span>
                      <span className="stat-label">
                        Explore Elections
                      </span>
                      <strong>View elections →</strong>
                    </button>

                    <button
                      className="stat-card"
                      onClick={() => selectSection("My Vote")}
                    >
                      <span className="stat-icon">✓</span>
                      <span className="stat-label">My Votes</span>
                      <strong>Voting history →</strong>
                    </button>

                    <button
                      className="stat-card"
                      onClick={() =>
                        selectSection("Become a Candidate")
                      }
                    >
                      <span className="stat-icon">＋</span>
                      <span className="stat-label">
                        Become a Candidate
                      </span>
                      <strong>Apply now →</strong>
                    </button>
                  </div>

                  <section className="dashboard-panel">
                    <div className="panel-heading">
                      <div>
                        <h2>Explore Your Campus Elections</h2>
                        <p>
                          Discover opportunities to make your voice count.
                        </p>
                      </div>

                      <button
                        className="text-btn"
                        onClick={() =>
                          selectSection("Explore Elections")
                        }
                      >
                        View All →
                      </button>
                    </div>

                    <div className="election-placeholder">
                      <div className="placeholder-icon">🗳️</div>
                      <h3>Your elections will appear here</h3>
                      <p>
                        Visit Explore Elections to discover available election
                        categories and candidates.
                      </p>
                      <button
                        className="primary-btn"
                        onClick={() =>
                          selectSection("Explore Elections")
                        }
                      >
                        Explore Elections →
                      </button>
                    </div>
                  </section>

                  <section className="dashboard-panel quick-panel">
                    <h2>Quick Access</h2>
                    <div className="quick-links">
                      <button
                        onClick={() => selectSection("Suggestions")}
                      >
                        ✉ Give a Suggestion
                      </button>
                      <button
                        onClick={() => selectSection("My Profile")}
                      >
                        ♙ View My Profile
                      </button>
                      <button
                        onClick={() => selectSection("Help & Support")}
                      >
                        ? Help & Support
                      </button>
                    </div>
                  </section>
                </>

              ) : activeSection === "Become a Candidate" ? (

  /* BECOME A CANDIDATE SECTION */
  <section className="candidate-page">
    <div className="candidate-heading">
      <p className="eyebrow">STUDENT LEADERSHIP ELECTIONS</p>
      <h1>Become a Candidate</h1>
      <p>
        Take the initiative, represent your fellow students,
        and make a meaningful difference in campus life.
      </p>
    </div>

    <div className="candidate-info">
      <h2>Before You Apply</h2>
      <p>
        Complete your application carefully. Make sure your
        information and campaign statement reflect your goals
        and commitment to student leadership.
      </p>
    </div>

    {!candidateSubmitted ? (
  <form
    className="candidate-form"
    onSubmit={submitCandidateApplication}
  >
      
<div className="candidate-form-heading">
  <h2>Candidate Application</h2>
  <p>All fields marked with * are mandatory.</p>
</div>

<div className="candidate-form-grid">
  <div className="candidate-field">
    <label>Full Name *</label>
    <input
      type="text"
      name="fullName"
      value={candidateForm.fullName}
      onChange={handleCandidateChange}
      placeholder="Enter your full name"
      required
    />
  </div>

  <div className="candidate-field">
    <label>Student ID *</label>
    <input
      type="text"
      name="studentId"
      value={candidateForm.studentId}
      onChange={handleCandidateChange}
      placeholder="Enter your student ID"
      required
    />
  </div>

  <div className="candidate-field">
    <label>Department *</label>
    <select
      name="department"
      value={candidateForm.department}
      onChange={handleCandidateChange}
      required
    >
      <option value="">Select Department</option>
      <option value="CSE">Computer Science and Engineering</option>
      <option value="ECE">Electronics and Communication Engineering</option>
      <option value="EEE">Electrical and Electronics Engineering</option>
      <option value="ME">Mechanical Engineering</option>
      <option value="CE">Civil Engineering</option>
      <option value="Other">Other</option>
    </select>
  </div>

  <div className="candidate-field">
    <label>Year of Study *</label>
    <select
      name="year"
      value={candidateForm.year}
      onChange={handleCandidateChange}
      required
    >
      <option value="">Select Year</option>
      <option value="1st Year">1st Year</option>
      <option value="2nd Year">2nd Year</option>
      <option value="3rd Year">3rd Year</option>
      <option value="4th Year">4th Year</option>
    </select>
  </div>
</div>

<div className="candidate-form-grid">
  <div className="candidate-field">
    <label>Election Category *</label>
    <div className="candidate-field">
  <label>Election Category *</label>

  <select
    name="category"
    value={candidateForm.category}
    onChange={(e) => {
      handleCandidateChange(e);
      setCandidateForm((previous) => ({
        ...previous,
        position: "",
      }));
    }}
    required
  >
    <option value="">Select Election Category</option>
    <option value="College Council">College Council</option>
    <option value="Education">Education</option>
    <option value="Sports">Sports</option>
    <option value="Cultural">Cultural</option>
    <option value="Student Welfare">Student Welfare</option>
  </select>
</div>

<div className="candidate-field">
  <label>Position Applying For *</label>

  <select
    name="position"
    value={candidateForm.position}
    onChange={handleCandidateChange}
    required
    disabled={!candidateForm.category}
  >
    <option value="">Select Position</option>

    {candidateForm.category === "College Council" && (
      <>
        <option value="President">President</option>
        <option value="Vice President">Vice President</option>
        <option value="General Secretary">General Secretary</option>
        <option value="Treasurer">Treasurer</option>
      </>
    )}

    {candidateForm.category === "Education" && (
      <>
        <option value="Education Representative">
          Education Representative
        </option>
        <option value="Academic Coordinator">
          Academic Coordinator
        </option>
      </>
    )}

    {candidateForm.category === "Sports" && (
      <>
        <option value="Sports Captain">Sports Captain</option>
        <option value="Sports Representative">Sports Representative</option>
      </>
    )}

    {candidateForm.category === "Cultural" && (
      <>
        <option value="Cultural Secretary">Cultural Secretary</option>
        <option value="Cultural Representative">
          Cultural Representative
        </option>
      </>
    )}

    {candidateForm.category === "Student Welfare" && (
      <>
        <option value="Student Welfare Representative">
          Student Welfare Representative
        </option>
        <option value="Student Support Coordinator">
          Student Support Coordinator
        </option>
      </>
    )}
  </select>
</div>
  </div>
</div>

<div className="candidate-photo-section">
  <h3>Profile Photograph *</h3>
  <p>
    Upload a clear profile photograph. This will be displayed
    on your candidate profile.
  </p>

  <div className="candidate-photo-upload">
    {candidatePhoto ? (
      <img
        src={candidatePhoto}
        alt="Candidate profile preview"
        className="candidate-photo-preview"
      />
    ) : (
      <div className="candidate-photo-placeholder">
        <span>♙</span>
        <p>No photograph selected</p>
      </div>
    )}

    <div className="candidate-photo-controls">
      <label htmlFor="candidatePhoto">
        Upload Profile Photo *
      </label>

      <input
        type="file"
        id="candidatePhoto"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleCandidatePhoto}
        required
      />

      {candidatePhotoName && (
        <p>{candidatePhotoName}</p>
      )}

      <small>JPG, PNG or WEBP · Maximum size: 2 MB</small>
    </div>
  </div>
</div>

<div className="candidate-field candidate-textarea-field">
  <label>Why do you want to become a candidate? *</label>
  <p>
    Share your motivation, leadership goals and what inspired
    you to participate in this election.
  </p>
  <textarea
    name="manifesto"
    value={candidateForm.manifesto}
    onChange={handleCandidateChange}
    placeholder="Describe your vision and goals as a student leader..."
    rows="5"
    maxLength="1000"
    required
  />
</div>

<div className="candidate-field candidate-textarea-field">
  <label>Why Should Students Vote for You? *</label>
  <p>
    Explain the positive changes, ideas and initiatives you
    plan to bring to the student community.
  </p>
  <textarea
    name="campaignMessage"
    value={candidateForm.campaignMessage}
    onChange={handleCandidateChange}
    placeholder="Tell students why you would be the right candidate..."
    rows="5"
    maxLength="1000"
    required
  />
</div>

<div className="candidate-declaration">
  <label className="candidate-checkbox">
    <input
      type="checkbox"
      name="declaration"
      checked={candidateForm.declaration}
      onChange={handleCandidateChange}
      required
    />
    <span>
      I hereby declare that the information provided in this
      application is accurate and complete. I agree to follow
      the university election guidelines and maintain fair
      campaigning practices.
    </span>
  </label>
</div>

{candidateError && (
  <div className="candidate-error">
    {candidateError}
  </div>
)}

<div className="candidate-submit-section">
  <p>
    Please review all your details before submitting your
    candidate application.
  </p>

  <button type="submit" className="candidate-submit-btn">
    Submit Application →
  </button>
</div>

    </form>
) : (
  <div className="candidate-success-card">
    <div className="candidate-success-icon">✓</div>

    <p className="eyebrow">APPLICATION RECEIVED</p>

    <h2>Application Submitted Successfully!</h2>

    <p>
      Thank you for taking the initiative to represent
      your fellow students.
    </p>

    <div className="candidate-status-box">
      <span>Application Status</span>
      <strong>Pending Review</strong>
    </div>

    <p className="candidate-success-note">
      Your application has been saved. The election
      administration will review your details.
    </p>

    <button
      type="button"
      className="candidate-submit-btn"
      onClick={() => selectSection("Dashboard")}
    >
      Return to Dashboard →
    </button>
  </div>
)}
  </section>
 ) : activeSection === "My Profile" ? (
  <section className="profile-page">

    <div className="profile-heading">
      <span className="section-eyebrow">STUDENT ACCOUNT</span>
      <h1>My Profile</h1>
      <p>Manage your student information and personal details.</p>
    </div>

    <div className="profile-hero-card">

      <div className="profile-hero-details">
        <span className="profile-status">● Active Student</span>

        {profileEditMode ? (
          <>
            <label>Full Name</label>
            <input
              value={profileData.fullName}
              onChange={(e) => handleProfileChange("fullName", e.target.value)}
              placeholder="Enter your full name"
            />

            <label>Department</label>
            <input
              value={profileData.department}
              onChange={(e) => handleProfileChange("department", e.target.value)}
              placeholder="Example: Computer Science and Engineering"
            />

            <label>Year of Study</label>
            <select
              value={profileData.year}
              onChange={(e) => handleProfileChange("year", e.target.value)}
            >
              <option value="">Select year</option>
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
            </select>

            <label>Phone Number</label>
            <input
              value={profileData.phone}
              onChange={(e) => handleProfileChange("phone", e.target.value)}
              placeholder="Enter phone number"
            />

            <label>About Me</label>
            <textarea
              value={profileData.bio}
              onChange={(e) => handleProfileChange("bio", e.target.value)}
              placeholder="Write a little about yourself..."
            />
          </>
        ) : (
          <>
            <h2>{profileData.fullName || "Welcome, Student!"}</h2>
            <p>
              Student ID: {sessionStorage.getItem("kluStudent") || "Not available"}
            </p>
            <p>
              {profileData.department || "Department not added"}
            </p>
            <p>
              {profileData.year || "Year not added"}
            </p>
          </>
        )}

        <div className="profile-action-buttons">
          {profileEditMode ? (
            <>
              <button className="profile-save-btn" onClick={saveProfile}>
                Save Changes
              </button>
              <button
                className="profile-cancel-btn"
                onClick={() => setProfileEditMode(false)}
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              className="profile-save-btn"
              onClick={() => setProfileEditMode(true)}
            >
              ✎ Edit Profile
            </button>
          )}
        </div>

        {profileSaved && (
          <p className="profile-success-message">
            ✓ Profile updated successfully!
          </p>
        )}
      </div>

      <div className="profile-photo-section">
        <div className="profile-photo-preview">
          {profileData.photo ? (
            <img src={profileData.photo} alt="Student profile" />
          ) : (
            <span>♙</span>
          )}
        </div>

        {profileEditMode && (
          <label className="profile-photo-upload">
            Change Photo
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                const file = e.target.files[0];

                if (!file) return;

                if (file.size > 2 * 1024 * 1024) {
                  alert("Please choose an image smaller than 2MB.");
                  e.target.value = "";
                  return;
                }

                const reader = new FileReader();
                reader.onload = () => {
                  handleProfileChange("photo", reader.result);
                };
                reader.readAsDataURL(file);
              }}
              hidden
            />
          </label>
        )}
      </div>

    </div>

    <div className="profile-details-card">
      <div className="profile-section-heading">
        <div>
          <span className="section-eyebrow">YOUR INFORMATION</span>
          <h2>Personal Information</h2>
        </div>
        <span>♙</span>
      </div>

      <div className="profile-details-grid">

        <div className="profile-detail">
          <label>Student ID</label>
          <p>{sessionStorage.getItem("kluStudent") || "Not available"}</p>
        </div>

        <div className="profile-detail">
          <label>University Email</label>
          <p>
            {sessionStorage.getItem("kluStudent")
              ? `${sessionStorage.getItem("kluStudent")}@kluniversity.in`
              : "Not available"}
          </p>
        </div>

        <div className="profile-detail">
          <label>Full Name</label>
          <p>{profileData.fullName || "Not added yet"}</p>
        </div>

        <div className="profile-detail">
          <label>Department</label>
          <p>{profileData.department || "Not added yet"}</p>
        </div>

        <div className="profile-detail">
          <label>Year of Study</label>
          <p>{profileData.year || "Not added yet"}</p>
        </div>

        <div className="profile-detail">
          <label>Phone Number</label>
          <p>{profileData.phone || "Not added yet"}</p>
        </div>

      </div>
    </div>

    <div className="profile-details-card">
      <div className="profile-section-heading">
        <div>
          <span className="section-eyebrow">ABOUT YOU</span>
          <h2>Personal Introduction</h2>
        </div>
        <span>✦</span>
      </div>

      <p className="profile-bio">
        {profileData.bio || "Add a short introduction about yourself using Edit Profile."}
      </p>
    </div>
  

  </section>

) : activeSection === "Results" ? (
  <section className="sr-page">
    <div className="sr-heading">
      <span className="section-eyebrow">ELECTION OUTCOMES</span>
      <h1>Election Results</h1>
      <p>
        Final results appear here after the administration publishes
        them.
      </p>
    </div>

    {(() => {
      const readList = (key) => {
        try {
          const value = JSON.parse(localStorage.getItem(key) || "[]");
          return Array.isArray(value) ? value : [];
        } catch {
          return [];
        }
      };

      const closedElections = readList("kluManagedElections").filter(
        (election) =>
          election.status === "Closed" && election.resultsPublished
      );
      const closedCategories = [
        ...new Set(closedElections.map((election) => election.category)),
      ];

      const approvedApplications = readList(
        "kluCandidateApplications"
      ).filter((application) => application.status === "Approved");
      const everyCandidate = [...demoCandidates, ...approvedApplications];
      const allVotes = readList("kluVotingHistory");

      if (closedCategories.length === 0) {
        return (
          <div className="sr-card sr-empty">
            <div className="sr-empty-icon">📊</div>
            <h3>No results yet</h3>
            <p>
              Final results will appear here once the administration
              publishes them.
            </p>
          </div>
        );
      }

      return closedCategories.map((category) => {
        const categoryVotes = allVotes.filter(
          (vote) => vote.category === category
        );

        const rows = everyCandidate
          .filter((candidate) => candidate.category === category)
          .map((candidate) => ({
            key: `${candidate.fullName}|${candidate.position}`,
            name: candidate.fullName,
            position: candidate.position,
            count: categoryVotes.filter(
              (vote) =>
                vote.candidateName === candidate.fullName &&
                vote.candidatePosition === candidate.position
            ).length,
          }))
          .sort((a, b) => b.count - a.count);

        const topCount = rows.length ? rows[0].count : 0;

        // Winner(s) fixed by the admin when results were published;
        // falls back to the current top vote count.
        const finalised = closedElections.find(
          (election) =>
            election.category === category && election.winners
        );
        const winnerKeys = new Set(
          finalised
            ? finalised.winners.map((w) => `${w.name}|${w.position}`)
            : rows
                .filter((row) => topCount > 0 && row.count === topCount)
                .map((row) => row.key)
        );
        const winnerRows = rows.filter((row) => winnerKeys.has(row.key));
        const electionNames = closedElections
          .filter((election) => election.category === category)
          .map((election) => election.name)
          .join(", ");

        return (
          <div className="sr-card" key={category}>
            <div className="sr-card-head">
              <div>
                <h2>{category}</h2>
                <p>{electionNames}</p>
              </div>
              <span className="sr-total">
                {categoryVotes.length} vote
                {categoryVotes.length === 1 ? "" : "s"} cast
              </span>
            </div>

            {rows.length > 0 && (
              <div className="sr-winner-banner">
                {winnerRows.length === 0
                  ? "No votes were cast in this election."
                  : winnerRows.length === 1
                  ? `🏆 Winner: ${winnerRows[0].name} (${winnerRows[0].position}) with ${winnerRows[0].count} votes`
                  : `Tie between ${winnerRows
                      .map((row) => row.name)
                      .join(" and ")} with ${winnerRows[0].count} votes each`}
              </div>
            )}

            {rows.length === 0 ? (
              <p>No candidates took part in this category.</p>
            ) : (
              <ResultPie rows={rows} winnerKeys={winnerKeys} final />
            )}
          </div>
        );
      });
    })()}
  </section>

) : activeSection === "My Vote" ? (
  <section className="my-vote-page">

    <div className="my-vote-heading">
      <span className="section-eyebrow">STUDENT ACCOUNT</span>
      <h1>My Vote</h1>
      <p>View your complete KLU Elections voting history.</p>
    </div>

    {(() => {
      const student = JSON.parse(
        sessionStorage.getItem("kluStudent") || "null"
      );

      const studentId = String(
  sessionStorage.getItem("kluStudent") || ""
);

      const allHistory = JSON.parse(
        localStorage.getItem("kluVotingHistory") || "[]"
      );

      const myHistory = allHistory
        .filter(
          (vote) => String(vote.voterId) === studentId
        )
        .sort(
          (a, b) =>
            new Date(b.votingDate) - new Date(a.votingDate)
        );

      return (
        <>
          <div className="my-vote-stats">

            <div className="my-vote-stat-card">
              <span>Total Votes Cast</span>
              <h2>{myHistory.length}</h2>
            </div>

            <div className="my-vote-stat-card">
              <span>Categories Participated</span>
              <h2>
                {new Set(myHistory.map((vote) => vote.category)).size}
              </h2>
            </div>

          </div>

          <div className="voting-history-card">

            <div className="voting-history-heading">
              <div>
                <span className="section-eyebrow">YOUR RECORDS</span>
                <h2>Complete Voting History</h2>
              </div>
              <span className="history-icon">▤</span>
            </div>

            {myHistory.length > 0 ? (
              <div className="voting-history-list">

                {myHistory.map((vote, index) => (
                  <div
                    className="voting-history-item"
                    key={`${vote.votingDate}-${index}`}
                  >

                    <div className="history-item-top">
                      <h3>{vote.category}</h3>
                      <span className="history-recorded">
                        ✓ {vote.status}
                      </span>
                    </div>

                    <p>
                      <strong>Election:</strong>{" "}
                      {vote.electionName}
                    </p>

                    <p>
                      <strong>Candidate:</strong>{" "}
                      {vote.candidateName}
                    </p>

                    <p>
                      <strong>Position:</strong>{" "}
                      {vote.candidatePosition}
                    </p>

                    <p>
                      <strong>Date:</strong>{" "}
                      {new Date(vote.votingDate).toLocaleDateString()}
                    </p>

                    <p>
                      <strong>Time:</strong>{" "}
                      {new Date(vote.votingDate).toLocaleTimeString()}
                    </p>

                    <div className="history-confirmation">
                      ✓ Vote successfully recorded
                    </div>

                  </div>
                ))}

              </div>
            ) : (
              <div className="empty-voting-history">
                <div className="empty-history-icon">▤</div>
                <h3>No Voting History Yet</h3>
                <p>
                  You haven't participated in any elections yet.
                  Your voting records will appear here after you vote.
                </p>
              </div>
            )}

          </div>
        </>
      );
    })()}

  </section>

    ) : activeSection === "Explore Elections" ? (
  <section className="explore-page">

    <div className="explore-header">
      <div>
        <span className="section-eyebrow">YOUR VOICE MATTERS</span>
        <h1>Explore Elections</h1>
        <p>Discover elections, explore leadership opportunities, and make your vote count.</p>
      </div>
    </div>

    <div className="election-category-section">
      <div className="section-heading">
        <div>
          <h2>Election Categories</h2>
          <p>Explore the different student election categories.</p>
        </div>
      </div>

      <div className="election-category-grid">

        {[
          {
            name: "College Council",
            icon: "🏛️",
            description: "Choose student leaders who represent the entire college."
          },
          {
            name: "Education",
            icon: "📚",
            description: "Support student representatives focused on academics."
          },
          {
            name: "Sports",
            icon: "🏆",
            description: "Explore leadership opportunities in sports and athletics."
          },
          {
            name: "Cultural",
            icon: "🎭",
            description: "Discover representatives for cultural events and activities."
          },
          {
            name: "Student Welfare",
            icon: "🤝",
            description: "Choose representatives who focus on student well-being."
          }
        ].map((category) => (
          <div className="election-category-card" key={category.name}>
            <div className="category-icon">{category.icon}</div>
            <h3>{category.name}</h3>
            <p>{category.description}</p>
            <button
  className="category-explore-btn"
  onClick={() => {
    setSelectedCategory(category.name);
    setActiveSection("Category Details");
  }}
>
  Explore Category <span>→</span>
</button>
          </div>
        ))}

      </div>
    </div>
        {/* ELECTION ANNOUNCEMENTS */}
    <div className="election-announcements-section">

      <div className="section-heading">
        <h2>Election Announcements</h2>
        <p>Stay updated with ongoing and upcoming student elections.</p>
      </div>

      <div className="announcement-grid">

        <div className="announcement-card ongoing-announcement">
          <div className="announcement-top">
            <span className="announcement-icon">📢</span>
            <span className="announcement-status ongoing-status">
              Ongoing
            </span>
          </div>

          <h3>Ongoing Elections</h3>
          <p>View elections currently in progress and explore their candidates.</p>

          <button
            className="announcement-btn"
            onClick={() => {
              setShowOngoingElections(!showOngoingElections);
              setSelectedElection(null);
            }}
          >
            {showOngoingElections ? "Hide Elections" : "View Ongoing Elections"}
            <span>→</span>
          </button>
        </div>

        <div className="announcement-card upcoming-announcement">
          <div className="announcement-top">
            <span className="announcement-icon">📅</span>
            <span className="announcement-status upcoming-status">
              Upcoming
            </span>
          </div>

          <h3>Upcoming Elections</h3>
          <p>Keep track of elections that are scheduled to take place.</p>

          <button
            className="announcement-btn"
            onClick={() => setShowUpcomingElections(!showUpcomingElections)}
          >
            {showUpcomingElections ? "Hide Elections" : "View Upcoming Elections"} <span>→</span>
          </button>
        </div>

      </div>

      {showOngoingElections && (
        <div className="ongoing-elections-list">
          <h3>Currently Ongoing Elections</h3>
          {managedElections.filter((e) => e.status === "Ongoing").length === 0 ? (
            <p className="announcement-note">
              No elections are ongoing right now.
            </p>
          ) : (
            managedElections
              .filter((e) => e.status === "Ongoing")
              .map((election) => (
                <button
                  className="ongoing-election-item"
                  key={election.id}
                  onClick={() => {
                    setSelectedElection(election.name);
                    setActiveSection("Election Details");
                  }}
                >
                  <div>
                    <strong>{election.name}</strong>
                    <span>{election.category}</span>
                  </div>
                  <span className="view-election-arrow">View Details →</span>
                </button>
              ))
          )}
        </div>
      )}

      {showUpcomingElections && (
        <div className="ongoing-elections-list">
          <h3>Upcoming Elections</h3>
          {managedElections.filter((e) => e.status === "Upcoming").length === 0 ? (
            <p className="announcement-note">
              No upcoming elections have been announced yet.
            </p>
          ) : (
            managedElections
              .filter((e) => e.status === "Upcoming")
              .map((election) => (
                <div className="ongoing-election-item" key={election.id}>
                  <div>
                    <strong>{election.name}</strong>
                    <span>{election.category}</span>
                  </div>
                  <span className="view-election-arrow">Upcoming</span>
                </div>
              ))
          )}
        </div>
      )}

    </div>

  </section>
  ) : activeSection === "Election Details" ? (
  <section className="election-details-page">

    <button
      className="back-to-explore-btn"
      onClick={() => {
        setActiveSection("Explore Elections");
        setSelectedElection(null);
      }}
    >
      ← Back to Explore Elections
    </button>

    <div className="election-details-header">
      <span className="section-eyebrow">ELECTION INFORMATION</span>

      <h1>{selectedElection}</h1>

      <p>
        Meet the candidates contesting in this election.
        Explore their profiles and campaign promises.
      </p>
    </div>

    <div className="candidate-list-heading">
      <h2>Participating Candidates</h2>
      <p>Only approved candidate applications will be displayed.</p>
    </div>

    <div className="approved-candidates-grid">
      {(() => {
        
const matchesSelectedElection = (candidate) => {
  const election = managedElections.find(
    (e) => e.name === selectedElection
  );
  return (
    candidate.category === (election ? election.category : selectedElection)
  );
};

const savedCandidates = JSON.parse(
  localStorage.getItem("kluCandidateApplications") || "[]"
);

const approvedCandidates = [
  ...demoCandidates.filter(matchesSelectedElection),
  ...savedCandidates.filter(
    (candidate) =>
      candidate.status === "Approved" &&
      matchesSelectedElection(candidate)
  )
];


        if (approvedCandidates.length === 0) {
          return (
            <div className="no-candidates-message">
              <div>👥</div>
              <h3>No Approved Candidates Yet</h3>
              <p>
                Candidate profiles will appear here once their
                applications are approved.
              </p>
            </div>
          );
        }

        
return approvedCandidates.map((candidate, index) => (
  <div
    className="approved-candidate-card"
    key={candidate.id || index}
    onClick={() => {
      setSelectedCandidate(candidate);
      setActiveSection("Candidate Profile");
    }}
    style={{ cursor: "pointer" }}
  >
    <img
      src={candidate.photo}
      alt={candidate.fullName}
      className="approved-candidate-photo"
    />

    <div className="approved-candidate-info">
      <span className="candidate-approved-label">
        APPROVED CANDIDATE
      </span>

      <h3>{candidate.fullName}</h3>

      <p className="candidate-position">
        {candidate.position}
      </p>

      <div className="candidate-manifesto">
        <h4>My Manifesto</h4>
        <p>{candidate.manifesto}</p>
      </div>

      <div className="candidate-campaign-message">
        <h4>Why Should You Vote for Me?</h4>
        <p>{candidate.campaignMessage}</p>
      </div>
    </div>
  </div>
));

      })()}
    </div>

  </section>
  ) : activeSection === "Category Details" ? (
  <section className="category-details-page">

    <button
      className="back-to-explore-btn"
      onClick={() => setActiveSection("Explore Elections")}
    >
      ← Back to Explore Elections
    </button>

    <div className="category-details-header">
      <span className="section-eyebrow">ELECTION CATEGORY</span>
      <h1>{selectedCategory}</h1>
      <p>
        Explore the candidates, their positions, and their campaign promises.
      </p>
    </div>

    <div className="candidate-list-heading">
      <h2>Available Candidates</h2>
      <p>Meet the approved candidates contesting in this category.</p>
    </div>

    <div className="approved-candidates-grid">

      {(() => {
        
const savedCandidates = JSON.parse(
  localStorage.getItem("kluCandidateApplications") || "[]"
);

const approvedCandidates = [
  ...demoCandidates.filter(
    (candidate) => candidate.category === selectedCategory
  ),

  ...savedCandidates.filter(
    (candidate) =>
      candidate.status === "Approved" &&
      candidate.category === selectedCategory
  )
];

        if (approvedCandidates.length === 0) {
          return (
            <div className="no-candidates-message">
              <div>👥</div>
              <h3>No Approved Candidates Yet</h3>
              <p>
                Approved candidate profiles will appear here.
              </p>
            </div>
          );
        }

        
return approvedCandidates.map((candidate, index) => (
  <div
    className="approved-candidate-card"
    key={candidate.id || index}
    onClick={() => {
      setSelectedCandidate(candidate);
      setActiveSection("Candidate Profile");
    }}
    style={{ cursor: "pointer" }}
  >
    <img
      src={candidate.photo}
      alt={candidate.fullName}
      className="approved-candidate-photo"
    />

    <div className="approved-candidate-info">
      <span className="candidate-approved-label">
        APPROVED CANDIDATE
      </span>

      <h3>{candidate.fullName}</h3>

      <p className="candidate-position">
        {candidate.position}
      </p>

      <div className="candidate-manifesto">
        <h4>My Manifesto</h4>
        <p>{candidate.manifesto}</p>
      </div>

      <div className="candidate-campaign-message">
        <h4>Why Should You Vote for Me?</h4>
        <p>{candidate.campaignMessage}</p>
      </div>
    </div>
  </div>
));

      })()}

    </div>

  </section>

) : activeSection === "Candidate Profile" && selectedCandidate ? (
  <section className="candidate-profile-page">

    <button
      className="back-to-explore-btn"
      onClick={() => {
        setSelectedCandidate(null);
        setActiveSection("Category Details");
      }}
    >
      ← Back to Candidates
    </button>

    <div className="candidate-profile-layout">

      
<div className="candidate-profile-details">
  <span className="section-eyebrow">
    OFFICIAL CANDIDATE PROFILE
  </span>

  <h1>{selectedCandidate.fullName}</h1>

  <h3>{selectedCandidate.position}</h3>

  <div className="candidate-basic-info">
    <p><strong>Department:</strong> {selectedCandidate.department}</p>
    <p><strong>Year:</strong> {selectedCandidate.year}</p>
    <p><strong>Category:</strong> {selectedCandidate.category}</p>
  </div>

  <div className="candidate-profile-introduction">
    <h2>About Me</h2>
    <p>{selectedCandidate.introduction || "No introduction available."}</p>
  </div>

  <div className="candidate-profile-manifesto">
    <h2>My Manifesto</h2>
    <p>{selectedCandidate.manifesto}</p>
  </div>

  <div className="candidate-profile-priorities">
    <h2>My Key Priorities</h2>
    {selectedCandidate.priorities?.length > 0 ? (
      <ul>
        {selectedCandidate.priorities.map((priority, index) => (
          <li key={index}>{priority}</li>
        ))}
      </ul>
    ) : (
      <p>No priorities added yet.</p>
    )}
  </div>

  <div className="candidate-profile-message">
    <h2>Why Should You Vote for Me?</h2>
    <p>{selectedCandidate.campaignMessage}</p>
  </div>

  
<button
  className="candidate-vote-btn"
  onClick={() => {
    const student = JSON.parse(
      sessionStorage.getItem("kluStudent") || "null"
    );

    if (!student) {
      alert("Please log in to vote.");
      return;
    }

    let liveElections = managedElections;
    try {
      liveElections = JSON.parse(localStorage.getItem("kluManagedElections") || "[]");
    } catch {}
    const related = liveElections.filter((e) => e.category === selectedCandidate.category);
    if (!related.some((e) => e.status === "Ongoing")) {
      const upcoming = related.some((e) => e.status === "Upcoming");
      alert(
        upcoming
          ? "Voting has not started yet. This election is Upcoming, so you can vote once the admin opens it."
          : "Voting is not open for this election."
      );
      return;
    }

    const voterId = String(
  sessionStorage.getItem("kluStudent") || ""
);

const voteKey = `${voterId}_${selectedCandidate.category}`;

if (votedCategories[voteKey]) {
  setShowAlreadyVoted(true);
  return;
}
    setShowVoteConfirm(true);
  }}
>
  Vote for This Candidate
</button>

</div>

<div className="candidate-profile-image">
  <img
    src={selectedCandidate.photo}
    alt={selectedCandidate.fullName}
  />
</div>

</div>
{showVoteConfirm && (
  <div className="vote-modal-overlay">
    <div className="vote-modal">
      <h2>Confirm Your Vote</h2>

      <p>
        Are you sure you want to vote for{" "}
        <strong>{selectedCandidate?.fullName}</strong>?
      </p>

      <p className="vote-warning">
        You can vote only once in this category.
      </p>

      <div className="vote-modal-actions">
        <button
          className="vote-cancel-btn"
          onClick={() => setShowVoteConfirm(false)}
        >
          Cancel
        </button>

        

<button
  className="vote-confirm-btn"
  onClick={() => {
    const voterId = String(
      sessionStorage.getItem("kluStudent") || ""
    );

    if (!voterId) {
      alert("Please log in again.");
      return;
    }

    const voteKey = `${voterId}_${selectedCandidate.category}`;

const updatedVotes = {
  ...votedCategories,
  [voteKey]: true
};

    const existingHistory = JSON.parse(
      localStorage.getItem("kluVotingHistory") || "[]"
    );

    const newVote = {
      voterId,
      voterName: "",
      electionName:
        selectedElection ||
        `${selectedCandidate.category} Election`,
      category: selectedCandidate.category,
      candidateName: selectedCandidate.fullName,
      candidatePosition: selectedCandidate.position,
      votingDate: new Date().toISOString(),
      status: "Recorded"
    };

    const updatedHistory = [
      ...existingHistory,
      newVote
    ];

    setVotedCategories(updatedVotes);

    localStorage.setItem(
      "kluVotedCategories",
      JSON.stringify(updatedVotes)
    );

    localStorage.setItem(
      "kluVotingHistory",
      JSON.stringify(updatedHistory)
    );

    logActivity("vote", `voted in ${selectedCandidate.category}`);
    setShowVoteConfirm(false);
    setShowVoteSuccess(true);
  }}
>
  Confirm Vote
</button>


      </div>
    </div>
  </div>
)}

{showVoteSuccess && (
  <div className="vote-modal-overlay">
    <div className="vote-modal vote-success-modal">
      <div className="vote-success-icon">✓</div>

      <h2>Vote Recorded Successfully!</h2>

      <p>
        Your vote has been recorded successfully!
        Thank you for participating in KLU Elections.
      </p>

      <button
        className="vote-confirm-btn"
        onClick={() => {
          setShowVoteSuccess(false);
          if (selectedCandidate && selectedCandidate.category) {
            setSelectedCategory(selectedCandidate.category);
          }
          setSelectedCandidate(null);
          setActiveSection("Category Details");
        }}
      >
        Continue
      </button>
    </div>
  </div>
)}

{showAlreadyVoted && (
  <div className="vote-modal-overlay">
    <div className="vote-modal">
      <div className="vote-success-icon">!</div>

      <h2>Already Voted!</h2>

      <p>
        You have already cast your vote in this category.
        You can vote only once per category.
      </p>

      <button
        className="vote-confirm-btn"
        onClick={() => setShowAlreadyVoted(false)}
      >
        Okay, Got It
      </button>
    </div>
  </div>
)}




</section>




) : activeSection === "Suggestions" ? (

                /* SUGGESTIONS SECTION */
                <section className="suggestions-page">
                  {!feedbackSubmitted ? (
                    <>
                      <div className="suggestions-heading">
                        <p className="eyebrow">
                          STUDENT FEEDBACK PORTAL
                        </p>
                        <h1>Share Your Voice</h1>
                        <p>
                          Your feedback helps us make our university community
                          better. Share a complaint, suggestion or new idea with us.
                        </p>
                      </div>

                      <div className="suggestions-card">
                        <div className="suggestions-card-heading">
                          <div className="suggestions-heading-icon">
                            ✉
                          </div>
                          <div>
                            <h2>Submit Your Feedback</h2>
                            <p>All fields are required.</p>
                          </div>
                        </div>

                        <form
                          className="suggestions-form"
                          onSubmit={submitFeedback}
                        >
                          <div className="suggestions-field">
                            <label htmlFor="feedback-category">
                              Feedback Category
                            </label>
                            <select
                              id="feedback-category"
                              value={feedbackCategory}
                              onChange={(e) =>
                                setFeedbackCategory(e.target.value)
                              }
                              required
                            >
                              <option value="">Choose a category</option>
                              <option value="Complaint">Complaint</option>
                              <option value="Suggestion">Suggestion</option>
                              <option value="New Idea">New Idea</option>
                            </select>
                          </div>

                          <div className="suggestions-field">
                            <label htmlFor="feedback-topic">
                              Topic Name
                            </label>
                            <input
                              id="feedback-topic"
                              type="text"
                              placeholder="Enter the topic of your feedback"
                              value={feedbackTopic}
                              onChange={(e) =>
                                setFeedbackTopic(e.target.value)
                              }
                              minLength={3}
                              maxLength={100}
                              required
                            />
                          </div>

                          <div className="suggestions-field">
                            <div className="suggestions-label-row">
                              <label htmlFor="feedback-message">
                                Your Complaint, Suggestion or Idea
                              </label>
                              <span>{feedbackText.length}/1000</span>
                            </div>

                            <textarea
                              id="feedback-message"
                              placeholder="Write your feedback here..."
                              value={feedbackText}
                              onChange={(e) =>
                                setFeedbackText(e.target.value)
                              }
                              minLength={10}
                              maxLength={1000}
                              rows={7}
                              required
                            />

                            <small>
                              Please write at least 10 characters so we can
                              understand your feedback.
                            </small>
                          </div>

                          <div className="suggestions-form-actions">
                            <button
                              type="button"
                              className="suggestions-back-btn"
                              onClick={() =>
                                setActiveSection("Dashboard")
                              }
                            >
                              ← Back to Dashboard
                            </button>

                            <button
                              type="submit"
                              className="primary-btn suggestions-submit-btn"
                            >
                              Submit Feedback →
                            </button>
                          </div>
                        </form>
                      </div>

                      <div className="suggestions-note">
                        <span>🔒</span>
                        <p>
                          Your feedback is associated with your student account.
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="feedback-success-card">
                      <div className="feedback-success-icon">✓</div>
                      <p className="eyebrow">
                        KLU STUDENT FEEDBACK
                      </p>
                      <h1>Feedback Received!</h1>
                      <p className="feedback-success-message">
                        Your {feedbackCategory.toLowerCase()} has been
                        successfully received. Thank you for taking the time
                        to share your thoughts with us.
                      </p>

                      <div className="feedback-receipt">
                        <span>SUBMITTED TOPIC</span>
                        <strong>{feedbackTopic}</strong>
                        <span>CATEGORY</span>
                        <strong>{feedbackCategory}</strong>
                      </div>

                      <div className="feedback-success-actions">
                        <button
                          className="primary-btn"
                          onClick={submitAnotherFeedback}
                        >
                          Submit Another Response
                        </button>

                        <button
                          className="suggestions-back-btn"
                          onClick={() =>
                            setActiveSection("Dashboard")
                          }
                        >
                          ← Back to Dashboard
                        </button>
                      </div>
                    </div>
                  )}
                </section>

              ) : activeSection === "Help & Support" ? (

                /* HELP & SUPPORT SECTION */
                <section className="help-page">
                  <div className="help-heading">
                    <p className="eyebrow">KLU ELECTIONS</p>
                    <h1>Help & Support</h1>
                    <p>
                      Need assistance? Find answers, contact our support team
                      or submit a support request.
                    </p>
                  </div>

                  {/* FAQ SECTION */}
                  <div className="help-card">
                    <h2>Frequently Asked Questions</h2>
                    <p>Find answers to common questions.</p>

                    <details className="faq-item">
                      <summary>
                        How do I log in to KLU Elections?
                      </summary>
                      <p>
                        Use your registered KL University email ID and
                        student password to log in.
                      </p>
                    </details>

                    <details className="faq-item">
                      <summary>
                        How can I participate in an election?
                      </summary>
                      <p>
                        Open Explore Elections, select an active election
                        and follow the instructions displayed.
                      </p>
                    </details>

                    <details className="faq-item">
                      <summary>
                        How can I check my voting history?
                      </summary>
                      <p>
                        Open My Votes from the sidebar to view your
                        available voting history.
                      </p>
                    </details>

                    <details className="faq-item">
                      <summary>
                        How can I become a candidate?
                      </summary>
                      <p>
                        Open Become a Candidate and check the application
                        information available there.
                      </p>
                    </details>

                    <details className="faq-item">
                      <summary>
                        What should I do if I face a technical issue?
                      </summary>
                      <p>
                        Submit a support request using the form below
                        and describe the issue clearly.
                      </p>
                    </details>
                  </div>

                  {/* CONTACT SUPPORT */}
                  <div className="help-card contact-card">
                    <div className="help-card-icon">✉</div>
                    <h2>Contact Support</h2>
                    <p>
                      Need personal assistance? Contact the KLU Elections
                      support team through your university's official
                      support channel.
                    </p>
                    <span className="support-email">
                      Official support email: To be updated
                    </span>
                  </div>

                  {/* SUPPORT REQUEST FORM */}
                  <div className="help-card">
                    <h2>Raise a Support Request</h2>
                    <p>Tell us what you need help with.</p>

                   
<form
  className="support-form"
  onSubmit={(e) => {
    e.preventDefault();

    const request = {
      category: e.target.category.value,
      subject: e.target.subject.value.trim(),
      priority: e.target.priority.value,
      description: e.target.description.value.trim(),
      submittedAt: new Date().toISOString(),
    };

    let requests = [];

    try {
      requests = JSON.parse(
        localStorage.getItem("kluSupportRequests") || "[]"
      );
      if (!Array.isArray(requests)) requests = [];
    } catch {
      requests = [];
    }

    requests.push(request);

    localStorage.setItem(
      "kluSupportRequests",
      JSON.stringify(requests)
    );

    logActivity("support", `raised a support request: ${request.subject}`);

    e.target.reset();
    alert("Your support request has been submitted successfully!");
  }}
>
  <div className="support-field">
    <label htmlFor="support-category">Issue Category</label>
    <select id="support-category" name="category" required>
      <option value="">Select an issue category</option>
      <option value="Login & Account">Login & Account</option>
      <option value="Voting & Elections">Voting & Elections</option>
      <option value="Candidate Registration">Candidate Registration</option>
      <option value="Technical Problem">Technical Problem</option>
      <option value="Other">Other</option>
    </select>
  </div>

  <div className="support-field">
    <label htmlFor="support-subject">Subject</label>
    <input
      id="support-subject"
      name="subject"
      type="text"
      placeholder="Briefly describe your issue"
      maxLength={100}
      required
    />
  </div>

  <div className="support-field">
    <label htmlFor="support-priority">Priority Level</label>
    <select id="support-priority" name="priority" required>
      <option value="">Select priority</option>
      <option value="Low">Low</option>
      <option value="Medium">Medium</option>
      <option value="High">High</option>
    </select>
  </div>

  <div className="support-field">
    <label htmlFor="support-description">Description</label>
    <textarea
      id="support-description"
      name="description"
      placeholder="Explain your issue in detail so our support team can assist you."
      rows={6}
      minLength={10}
      maxLength={1000}
      required
    />
    <small>Provide at least 10 characters.</small>
  </div>

  <button type="submit" className="primary-btn">
    Submit Support Request →
  </button>
</form>

                  </div>

                  <button
                    className="suggestions-back-btn"
                    onClick={() => setActiveSection("Dashboard")}
                  >
                    ← Back to Dashboard
                  </button>
                </section>

              ) : (

                /* GENERIC PLACEHOLDER FOR OTHER SECTIONS */
                <section className="section-placeholder">
                  <div className="placeholder-icon">
                    {
                      menuItems.find(
                        (item) => item.name === activeSection
                      )?.icon
                    }
                  </div>

                  <p className="eyebrow">KLU ELECTIONS</p>
                  <h1>{activeSection}</h1>

                  <p>
                    This section is ready for development. We'll add its
                    features step by step.
                  </p>

                  <button
                    className="primary-btn"
                    onClick={() => setActiveSection("Dashboard")}
                  >
                    ← Back to Dashboard
                  </button>
                </section>
              )}
            </div>
          </main>
        </div>
      )}

      {/* FOOTER */}
      {page !== "dashboard" && (
        <footer>
          <p>© 2026 KLU Elections | KL University</p>
          <p>Your Voice. Your Choice.</p>
        </footer>
      )}

      {/* LOGIN SUCCESS */}
      {showLoginSuccess && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-success-icon">✓</div>
            <h2>Login Successful!</h2>
            <p>
              Welcome to KLU Elections. You have signed in successfully.
            </p>
            <button
              className="primary-btn full-btn"
              onClick={continueToNotifications}
            >
              Continue →
            </button>
          </div>
        </div>
      )}

      {/* NOTIFICATION PROMPT */}
      {showNotificationPrompt && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="notification-icon">🔔</div>
            <h2>Stay Updated!</h2>
            <p>
              Would you like to turn on notifications for election
              announcements, voting deadlines and results?
            </p>
            <button
              className="primary-btn full-btn"
              onClick={enableNotifications}
            >
              Turn On Notifications
            </button>
            <button
              className="secondary-btn full-btn"
              onClick={() => setShowNotificationPrompt(false)}
            >
              Maybe Later
            </button>
          </div>
        </div>
      )}

      {/* LOGOUT CONFIRMATION */}
      {showLogoutConfirm && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="notification-icon">↪</div>
            <h2>Logout?</h2>
            <p>
              Are you sure you want to log out of KLU Elections?
            </p>

            <button
              className="primary-btn full-btn"
              onClick={logout}
            >
              Yes, Logout
            </button>

            <button
              className="secondary-btn full-btn"
              onClick={() => setShowLogoutConfirm(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* FLOATING CHATBOT */}
      <div className="chatbot-container">
        {chatOpen && (
          <div className="chatbot-window">
            <div className="chatbot-header">
              <div className="chatbot-avatar">🤖</div>

              <div>
                <h3>KLU AI Assistant</h3>
                <span>Student Support</span>
              </div>

              <button
                type="button"
                className="chatbot-close"
                onClick={() => setChatOpen(false)}
              >
                ×
              </button>
            </div>

            <div className="chatbot-messages">
              {chatMessages.map((message, index) => (
                <div
                  key={index}
                  className={`chat-message ${message.sender}`}
                >
                  {message.text}
                </div>
              ))}

              {chatTyping && (
                <div className="chat-message bot">
                  Typing...
                </div>
              )}
            </div>

            <form
              className="chatbot-input-area"
              onSubmit={sendChatMessage}
            >
              <input
                type="text"
                placeholder="Ask me anything..."
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
              />

              <button type="submit" disabled={chatTyping}>
                ➤
              </button>
            </form>
          </div>
        )}

        <button
          type="button"
          className="chatbot-toggle"
          onClick={() => setChatOpen(!chatOpen)}
          aria-label="Open AI assistant"
        >
          {chatOpen ? "×" : "💬"}
        </button>
      </div>
    </div>
  );
}

export default App;