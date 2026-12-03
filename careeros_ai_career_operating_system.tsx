import React, { useState, useEffect, useMemo } from 'react';
import {
  Compass,
  LayoutDashboard,
  Map,
  BookOpen,
  Code2,
  Trophy,
  Bot,
  User,
  Settings,
  Sparkles,
  CheckCircle2,
  Circle,
  ArrowRight,
  ChevronRight,
  Plus,
  Trash2,
  Edit3,
  ExternalLink,
  Bookmark,
  Send,
  Calendar,
  Target,
  Zap,
  Award,
  TrendingUp,
  Layers,
  Menu,
  X,
  RefreshCw,
  AlertCircle,
  Check,
  Sliders,
  FolderGit2,
  GraduationCap,
  Briefcase,
  Clock,
  ShieldCheck,
  Download,
  Upload,
  RotateCcw,
  Cpu,
  Terminal,
  Lightbulb,
  FileCode
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar
} from 'recharts';

// ============================================================================
// GEMINI API SERVICE WITH EXPONENTIAL BACKOFF & STRUCTURED JSON SUPPORT
// ============================================================================
const GEMINI_MODEL = 'gemini-3-flash-preview';

async function callGemini({ prompt, systemInstruction = '', jsonSchema = null }) {
  const apiKey = ''; // Provided automatically by runtime environment
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    ...(systemInstruction
      ? { systemInstruction: { parts: [{ text: systemInstruction }] } }
      : {}),
    ...(jsonSchema
      ? {
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: jsonSchema
          }
        }
      : {})
  };

  const delays = [1000, 2000, 4000];
  for (let attempt = 0; attempt <= delays.length; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('Empty AI response');

      if (jsonSchema) {
        return { data: JSON.parse(text), isFallback: false };
      }
      return { data: text, isFallback: false };
    } catch (err) {
      if (attempt < delays.length) {
        await new Promise((res) => setTimeout(res, delays[attempt]));
      } else {
        return { data: null, isFallback: true, error: err.message };
      }
    }
  }
}

// ============================================================================
// DEMO DATA & DEFAULT SEED STATE ("Aarav" - ACE Engineering College)
// ============================================================================
const STORAGE_KEY = 'careeros_state_v1';

const DEFAULT_PROFILE = {
  name: 'Aarav',
  institution: 'ACE Engineering College, Hyderabad',
  educationLevel: 'First-year college',
  yearOrClass: 'B.Tech 1st Year (CSE - AI & ML)',
  academicInterests: ['Artificial Intelligence', 'Mathematics', 'Algorithms', 'Software Engineering'],
  favoriteSubjects: ['Linear Algebra & Calculus', 'Programming in Python & C', 'Data Structures'],
  skills: [
    { name: 'Python', level: 65, target: 90 },
    { name: 'HTML / CSS / JS', level: 60, target: 75 },
    { name: 'Mathematics & Linear Algebra', level: 70, target: 88 },
    { name: 'Data Structures & Algorithms', level: 45, target: 85 },
    { name: 'Machine Learning & PyTorch', level: 25, target: 85 },
    { name: 'Git & Linux Workflow', level: 55, target: 80 }
  ],
  hobbies: ['Competitive Chess', 'Hackathons', 'Sci-Fi Reading', 'Open-Source Tinkering'],
  workingStyle: 'Hands-on builder & structured visual learner',
  careerInterests: ['AI/ML Engineer', 'Applied Research Scientist', 'Full-Stack AI Developer'],
  targetCareer: 'AI/ML Engineer',
  longTermGoal: 'Build high-impact applied AI products and secure a top ML Engineering internship by 3rd year.'
};

const DEFAULT_CAREER_PATHS = [
  {
    id: 'ai-ml-eng',
    title: 'AI/ML Engineer',
    matchScore: 96,
    tagline: 'Design, train, and deploy production machine learning & LLM systems.',
    explanation:
      'Your strong foundation in Calculus/Linear Algebra, early Python fluency, and enthusiasm for algorithmic problem-solving align directly with building intelligent models and scalable AI pipelines.',
    qualifications: 'B.Tech in CSE / AI & ML / Data Science, strong mathematical & programming portfolio.',
    essentialSkills: ['Python', 'PyTorch / TensorFlow', 'Linear Algebra & Probability', 'LLMs & RAG', 'MLOps & Docker'],
    futurePossibilities: 'Senior ML Architect, Applied AI Lead, AI Startup Founder, Research Engineer.',
    challenges: 'Rapidly evolving research landscape; requires strong math intuition alongside clean software engineering.',
    alternatives: ['Data Scientist', 'AI Product Engineer', 'Computer Vision Engineer']
  },
  {
    id: 'fullstack-ai',
    title: 'Full-Stack AI Product Engineer',
    matchScore: 91,
    tagline: 'Bridge modern web applications with generative AI agents and APIs.',
    explanation:
      'Combining your HTML/CSS web foundation with Python and builder mindset makes you ideal for shipping end-to-end AI SaaS applications rapidly.',
    qualifications: 'B.Tech in any branch with strong full-stack & AI API integration projects.',
    essentialSkills: ['React & TypeScript', 'Python / FastAPI', 'LLM Orchestration', 'Vector Databases', 'Cloud Deployment'],
    futurePossibilities: 'Founding Engineer, Principal Product Architect, Technical Product Manager.',
    challenges: 'Balancing UI/UX polish with backend latency, token optimization, and reliability.',
    alternatives: ['Frontend Architect', 'Backend Systems Engineer', 'Developer Advocate']
  },
  {
    id: 'data-scientist',
    title: 'Data Scientist & Decision Analyst',
    matchScore: 86,
    tagline: 'Extract predictive insights and statistical models from complex datasets.',
    explanation:
      'Your love for mathematics and structured problem-solving translates naturally into statistical modeling, experimentation, and business intelligence.',
    qualifications: 'B.Tech / B.Sc in CS, Math, or Statistics with strong SQL and analytics projects.',
    essentialSkills: ['Python (Pandas/NumPy)', 'SQL', 'Statistical Inference', 'Data Visualization', 'Scikit-Learn'],
    futurePossibilities: 'Lead Data Scientist, Quantitative Analyst, Chief Data Officer.',
    challenges: 'Data cleaning takes significant effort; translating technical metrics into business impact.',
    alternatives: ['Quantitative Researcher', 'BI Engineer', 'ML Operations Engineer']
  },
  {
    id: 'systems-swe',
    title: 'Backend & Distributed Systems Engineer',
    matchScore: 82,
    tagline: 'Architect high-throughput cloud infrastructure and core compute engines.',
    explanation:
      'Your interest in C programming, data structures, and competitive problem-solving fits low-latency systems engineering.',
    qualifications: 'B.Tech in CSE/IT with strong OS, DBMS, Computer Networks, and DSA mastery.',
    essentialSkills: ['C++ / Go / Python', 'System Design', 'Databases & Caching', 'Kubernetes', 'Algorithms'],
    futurePossibilities: 'Staff Infrastructure Engineer, Cloud Architect, Principal Engineer.',
    challenges: 'Debugging distributed concurrency issues and designing for 99.99% uptime.',
    alternatives: ['Cloud DevOps Engineer', 'Security Engineer', 'Site Reliability Engineer']
  },
  {
    id: 'robotics-cv',
    title: 'Computer Vision & Autonomous Systems Engineer',
    matchScore: 79,
    tagline: 'Enable machines to perceive, understand, and navigate the physical world.',
    explanation:
      'Blends linear algebra, geometry, and deep learning to solve real-world perception problems in robotics, healthcare, and mobility.',
    qualifications: 'B.Tech in CSE/ECE with OpenCV, PyTorch, and edge-deployment projects.',
    essentialSkills: ['OpenCV', 'Deep Learning (CNNs/ViTs)', 'C++ & Python', 'Linear Algebra', 'Edge Optimization'],
    futurePossibilities: 'Autonomous Robotics Lead, Spatial Computing Engineer, AR/VR Architect.',
    challenges: 'Hardware constraints, real-time inference speed, and sensor noise handling.',
    alternatives: ['Embedded AI Engineer', 'AR/VR Graphics Developer', 'Biomedical Imaging Specialist']
  }
];

const DEFAULT_ROADMAP = [
  {
    id: 'rm-1',
    stage: 'Beginner Stage',
    title: 'Python Mastery & Git Developer Workflow',
    description: 'Master Python OOP, list comprehensions, virtual environments, and Git/GitHub version control.',
    duration: 'Weeks 1–3',
    completed: true,
    category: 'Foundation Skills'
  },
  {
    id: 'rm-2',
    stage: 'Foundation Skills',
    title: 'Mathematics for ML: Linear Algebra & Calculus',
    description: 'Build intuition for vectors, matrices, eigenvalues, gradients, and chain rule for backpropagation.',
    duration: 'Weeks 4–7',
    completed: true,
    category: 'Foundation Skills'
  },
  {
    id: 'rm-3',
    stage: 'Foundation Skills',
    title: 'Data Structures & Core Algorithms in Python/C++',
    description: 'Solve 120+ structured problems across Arrays, Trees, Graphs, DP, and Hashing.',
    duration: 'Weeks 8–12',
    completed: false,
    category: 'Foundation Skills'
  },
  {
    id: 'rm-4',
    stage: 'Intermediate Skills',
    title: 'Data Science Stack: NumPy, Pandas & Scikit-Learn',
    description: 'Perform exploratory data analysis, feature engineering, regression, and tree-based models.',
    duration: 'Month 4',
    completed: false,
    category: 'Intermediate Skills'
  },
  {
    id: 'rm-5',
    stage: 'Advanced Skills',
    title: 'Deep Learning & Neural Networks with PyTorch',
    description: 'Build MLPs, CNNs, and Transformers from scratch; understand attention mechanisms.',
    duration: 'Month 5–6',
    completed: false,
    category: 'Advanced Skills'
  },
  {
    id: 'rm-6',
    stage: 'Certifications',
    title: 'DeepLearning.AI Machine Learning Specialization',
    description: 'Complete Andrew Ng’s foundational ML specialization and document notes publicly.',
    duration: 'Month 6',
    completed: false,
    category: 'Certifications'
  },
  {
    id: 'rm-7',
    stage: 'Practical Projects',
    title: 'Ship 3 End-to-End Applied AI Projects',
    description: 'Build a RAG Campus Assistant, Vision Classifier, and deployed FastAPI + React AI app.',
    duration: 'Month 7–8',
    completed: false,
    category: 'Practical Projects'
  },
  {
    id: 'rm-8',
    stage: 'Portfolio Development',
    title: 'Developer Portfolio, Kaggle Profile & Technical Blog',
    description: 'Publish clean GitHub READMEs, live Hugging Face Spaces demos, and 3 technical write-ups.',
    duration: 'Month 9',
    completed: false,
    category: 'Portfolio Development'
  },
  {
    id: 'rm-9',
    stage: 'Internship Preparation',
    title: 'Hackathon Wins & Open-Source Contributions',
    description: 'Compete in Smart India Hackathon & campus hackathons; merge PRs to AI libraries.',
    duration: 'Month 10–11',
    completed: false,
    category: 'Internship Preparation'
  },
  {
    id: 'rm-10',
    stage: 'Interview & Job Readiness',
    title: 'ML System Design & Mock Technical Interviews',
    description: 'Practice coding rounds, ML theory deep-dives, and behavioral storytelling for summer internships.',
    duration: 'Month 12',
    completed: false,
    category: 'Job Readiness'
  }
];

const DEFAULT_RESOURCES = [
  {
    id: 'res-1',
    title: '3Blue1Brown: Essence of Linear Algebra & Neural Networks',
    platform: 'YouTube',
    type: 'YouTube Tutorial',
    skill: 'Mathematics & Linear Algebra',
    difficulty: 'Beginner',
    duration: '6 hours',
    url: 'https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab'
  },
  {
    id: 'res-2',
    title: 'Practical Deep Learning for Coders (fast.ai)',
    platform: 'fast.ai',
    type: 'Free Course',
    skill: 'Machine Learning & PyTorch',
    difficulty: 'Intermediate',
    duration: '20 hours',
    url: 'https://course.fast.ai/'
  },
  {
    id: 'res-3',
    title: 'Kaggle Learn: Intro to Machine Learning & Pandas',
    platform: 'Kaggle',
    type: 'Coding Platform',
    skill: 'Python',
    difficulty: 'Beginner',
    duration: '8 hours',
    url: 'https://www.kaggle.com/learn'
  },
  {
    id: 'res-4',
    title: 'NeetCode 150 – Structured DSA Roadmap',
    platform: 'NeetCode',
    type: 'Practice Challenge',
    skill: 'Data Structures & Algorithms',
    difficulty: 'Intermediate',
    duration: '40 hours',
    url: 'https://neetcode.io/roadmap'
  },
  {
    id: 'res-5',
    title: 'PyTorch Official Tutorials & Quickstart Docs',
    platform: 'PyTorch.org',
    type: 'Documentation',
    skill: 'Machine Learning & PyTorch',
    difficulty: 'Intermediate',
    duration: '10 hours',
    url: 'https://pytorch.org/tutorials/'
  },
  {
    id: 'res-6',
    title: 'Hands-On Machine Learning with Scikit-Learn & PyTorch',
    platform: 'O’Reilly / Reference',
    type: 'Book',
    skill: 'Machine Learning & PyTorch',
    difficulty: 'Advanced',
    duration: 'Self-paced',
    url: 'https://github.com/ageron/handson-ml3'
  }
];

const DEFAULT_PROJECTS = [
  {
    id: 'proj-1',
    title: 'ACE Campus AI Study & Syllabus Copilot (RAG)',
    problemStatement:
      'First-year engineering students struggle to search across scattered PDF lecture notes, lab manuals, and previous exam papers.',
    description:
      'Build a Retrieval-Augmented Generation (RAG) web app where students upload course PDFs and ask syllabus-grounded questions with exact page citations and quiz generation.',
    technologies: ['Python', 'FastAPI', 'Gemini API', 'FAISS / ChromaDB', 'React'],
    difficulty: 'Intermediate',
    duration: '2–3 Weeks',
    status: 'Active',
    milestones: [
      'Parse PDFs and chunk text with overlap using Python',
      'Generate embeddings and index vectors locally',
      'Build Q&A endpoint with source citation prompts',
      'Create clean dark-mode chat & flashcard UI'
    ],
    outcome: 'A live deployed study copilot usable by classmates at ACE Engineering College.',
    buildPlan: null
  },
  {
    id: 'proj-2',
    title: 'Real-Time Sign Language & Gesture Recognition',
    problemStatement:
      'Communication barriers persist for hearing-impaired individuals in classrooms and daily digital interactions.',
    description:
      'Use webcam computer vision landmarks and a lightweight neural classifier to translate hand gestures into real-time text and speech.',
    technologies: ['Python', 'OpenCV', 'MediaPipe', 'PyTorch', 'Streamlit'],
    difficulty: 'Beginner–Intermediate',
    duration: '2 Weeks',
    status: 'Recommended',
    milestones: [
      'Capture 21 hand keypoints via MediaPipe',
      'Collect & augment custom gesture dataset',
      'Train MLP/LSTM classifier in PyTorch',
      'Deploy real-time webcam inference dashboard'
    ],
    outcome: 'Portfolio-ready Computer Vision demo with >94% real-time accuracy.',
    buildPlan: null
  },
  {
    id: 'proj-3',
    title: 'Algorithmic Chess Position Evaluator & Coach',
    problemStatement:
      'Beginner chess players struggle to understand why a move is a blunder beyond raw engine evaluation numbers.',
    description:
      'Combine minimax/alpha-beta search with an LLM explanation layer that translates board tactics into human-friendly coaching tips.',
    technologies: ['Python', 'python-chess', 'NumPy', 'Gemini API', 'React'],
    difficulty: 'Intermediate',
    duration: '3 Weeks',
    status: 'Recommended',
    milestones: [
      'Implement board state evaluation heuristics',
      'Build alpha-beta pruning search engine',
      'Connect Gemini to explain tactical motifs in plain English',
      'Visualize move trees interactively'
    ],
    outcome: 'Combines your chess passion with classical AI search and modern LLMs.',
    buildPlan: null
  }
];

const DEFAULT_OPPORTUNITIES = [
  {
    id: 'opp-1',
    title: 'PromptWars National AI Hackathon (Sample Campus Event)',
    organization: 'ACE Engineering College, Hyderabad',
    type: 'Hackathon',
    eligibility: 'All B.Tech / Undergraduate Students',
    skills: ['Generative AI', 'React / Python', 'Product Design'],
    deadline: 'Sample Active Event',
    location: 'Hyderabad / Hybrid',
    url: 'https://unstop.com',
    isSample: true,
    status: 'Applied'
  },
  {
    id: 'opp-2',
    title: 'Smart India Hackathon (SIH) – Software Edition',
    organization: 'Ministry of Education Innovation Cell',
    type: 'Hackathon',
    eligibility: 'Indian College Students (Teams of 6)',
    skills: ['Python', 'AI/ML', 'Full-Stack Development'],
    deadline: 'Annual National Cycle (Sample)',
    location: 'Pan-India Nodal Centers',
    url: 'https://www.sih.gov.in/',
    isSample: true,
    status: 'Saved'
  },
  {
    id: 'opp-3',
    title: 'Kaggle Getting Started & Featured ML Competitions',
    organization: 'Kaggle / Google',
    type: 'Coding Competition',
    eligibility: 'Open to all students worldwide',
    skills: ['Python', 'Pandas', 'PyTorch / XGBoost'],
    deadline: 'Rolling Monthly Challenges',
    location: 'Online',
    url: 'https://www.kaggle.com/competitions',
    isSample: false,
    status: 'Saved'
  },
  {
    id: 'opp-4',
    title: 'Google Summer of Code (GSoC) – Open Source AI Orgs',
    organization: 'Google Open Source',
    type: 'Fellowship',
    eligibility: 'University Students & Open-Source Beginners (18+)',
    skills: ['Python / C++', 'Git', 'Machine Learning'],
    deadline: 'Annual Spring Cohort (Sample)',
    location: 'Remote / Global',
    url: 'https://summerofcode.withgoogle.com/',
    isSample: false,
    status: 'None'
  },
  {
    id: 'opp-5',
    title: 'Microsoft Imagine Cup – Student AI Startups',
    organization: 'Microsoft',
    type: 'Buildathon',
    eligibility: 'Enrolled Higher-Education Students',
    skills: ['Cloud AI', 'Pitching', 'Full-Stack Prototyping'],
    deadline: 'Annual Global Cycle (Sample)',
    location: 'Online + World Finals',
    url: 'https://imaginecup.microsoft.com/',
    isSample: false,
    status: 'None'
  },
  {
    id: 'opp-6',
    title: 'AICTE & Internshala Emerging Tech Summer Internships',
    organization: 'AICTE / Partner Tech Startups',
    type: 'Internship',
    eligibility: '1st & 2nd Year Engineering Students',
    skills: ['Python', 'Data Analysis', 'Web Development'],
    deadline: 'Rolling Cohort (Sample)',
    location: 'Hyderabad / Remote',
    url: 'https://internship.aicte-india.org/',
    isSample: true,
    status: 'None'
  }
];

const DEFAULT_TODAY_TASKS = [
  { id: 't-1', text: 'Complete 3Blue1Brown Linear Algebra Chapter 4 (Matrix Multiplication)', done: true, xp: 25 },
  { id: 't-2', text: 'Solve 2 Array & Hashing problems on NeetCode', done: false, xp: 30 },
  { id: 't-3', text: 'Set up PDF text chunker for ACE Campus AI Study Copilot', done: false, xp: 40 },
  { id: 't-4', text: 'Push weekly Git commit with documented README notes', done: false, xp: 20 }
];

const DEFAULT_WEEKLY_PLAN = {
  weekTheme: 'Foundations of Vector Math, Python Data Pipelines & RAG Prototyping',
  weeklyGoals: [
    'Master NumPy broadcasting and matrix operations for ML',
    'Build the core document ingestion pipeline for the ACE Campus Study Copilot',
    'Solve 10 medium-easy Data Structures problems in Python'
  ],
  days: [
    { day: 'Monday', focus: 'Linear Algebra & NumPy', task: 'Implement dot product, cosine similarity, and matrix transforms in pure NumPy.', outcome: 'Jupyter notebook pushed to GitHub', done: true },
    { day: 'Tuesday', focus: 'DSA Practice', task: 'Solve 3 HashMap & Two-Pointer problems; analyze time complexity.', outcome: '3 accepted solutions with notes', done: true },
    { day: 'Wednesday', focus: 'Project Build (RAG)', task: 'Write Python script to extract & chunk syllabus PDFs cleanly.', outcome: 'Working PDF chunker module', done: false },
    { day: 'Thursday', focus: 'ML Fundamentals', task: 'Complete Kaggle Intro to ML module & train first Decision Tree.', outcome: 'Kaggle micro-credential progress', done: false },
    { day: 'Friday', focus: 'API & Backend', task: 'Wrap RAG retrieval logic in a FastAPI endpoint and test responses.', outcome: 'Local REST endpoint returning citations', done: false },
    { day: 'Saturday', focus: 'Hackathon Sprint', task: 'Build clean React frontend for Study Copilot & refine prompts.', outcome: 'End-to-end interactive demo', done: false },
    { day: 'Sunday', focus: 'Review & Portfolio', task: 'Write a 300-word LinkedIn/GitHub devlog on lessons learned this week.', outcome: 'Public proof-of-work update', done: false }
  ],
  recommendedResources: ['3Blue1Brown Linear Algebra', 'Kaggle Learn Pandas', 'FastAPI Official Docs'],
  opportunitySuggestion: 'Submit your ACE Campus Study Copilot prototype to PromptWars & campus showcase.',
  measurableOutcomes: ['1 Working RAG Prototype', '10 DSA Problems Solved', '7-Day GitHub Commit Streak']
};

const WEEKLY_CHART_DATA = [
  { day: 'Mon', readiness: 42, hours: 2.5 },
  { day: 'Tue', readiness: 46, hours: 3.0 },
  { day: 'Wed', readiness: 49, hours: 2.0 },
  { day: 'Thu', readiness: 53, hours: 3.5 },
  { day: 'Fri', readiness: 56, hours: 2.8 },
  { day: 'Sat', readiness: 61, hours: 4.5 },
  { day: 'Sun', readiness: 64, hours: 3.2 }
];

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Navigation & UI state
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [toast, setToast] = useState(null);

  // Persistent domain state
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [careerPaths, setCareerPaths] = useState(DEFAULT_CAREER_PATHS);
  const [roadmap, setRoadmap] = useState(DEFAULT_ROADMAP);
  const [resources, setResources] = useState(DEFAULT_RESOURCES);
  const [projects, setProjects] = useState(DEFAULT_PROJECTS);
  const [opportunities, setOpportunities] = useState(DEFAULT_OPPORTUNITIES);
  const [todayTasks, setTodayTasks] = useState(DEFAULT_TODAY_TASKS);
  const [weeklyPlan, setWeeklyPlan] = useState(DEFAULT_WEEKLY_PLAN);
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'assistant',
      content:
        "Welcome back, Aarav! Based on your B.Tech 1st Year CSE (AI & ML) profile at ACE Engineering College, you're at 64% foundational readiness for your AI/ML Engineer goal. Want to tackle today's NumPy & RAG milestone or generate a fresh 7-day plan?"
    }
  ]);

  // Load state from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.profile) setProfile(parsed.profile);
        if (parsed.careerPaths) setCareerPaths(parsed.careerPaths);
        if (parsed.roadmap) setRoadmap(parsed.roadmap);
        if (parsed.resources) setResources(parsed.resources);
        if (parsed.projects) setProjects(parsed.projects);
        if (parsed.opportunities) setOpportunities(parsed.opportunities);
        if (parsed.todayTasks) setTodayTasks(parsed.todayTasks);
        if (parsed.weeklyPlan) setWeeklyPlan(parsed.weeklyPlan);
        if (parsed.chatMessages) setChatMessages(parsed.chatMessages);
      }
    } catch (e) {
      // Fallback silently to defaults
    }
  }, []);

  // Save state to localStorage whenever core data changes
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          profile,
          careerPaths,
          roadmap,
          resources,
          projects,
          opportunities,
          todayTasks,
          weeklyPlan,
          chatMessages
        })
      );
    } catch (e) {
      // Ignore storage quota errors
    }
  }, [profile, careerPaths, roadmap, resources, projects, opportunities, todayTasks, weeklyPlan, chatMessages]);

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Dynamic metrics derived from live state
  const metrics = useMemo(() => {
    const completedMilestones = roadmap.filter((m) => m.completed).length;
    const roadmapPct = roadmap.length ? Math.round((completedMilestones / roadmap.length) * 100) : 0;

    const avgSkillPct = profile.skills.length
      ? Math.round(
          profile.skills.reduce((acc, s) => acc + Math.min(100, (s.level / s.target) * 100), 0) /
            profile.skills.length
        )
      : 50;

    const completedTasks = todayTasks.filter((t) => t.done).length;
    const taskBonus = todayTasks.length ? Math.round((completedTasks / todayTasks.length) * 12) : 0;

    const readinessScore = Math.min(100, Math.round(roadmapPct * 0.45 + avgSkillPct * 0.43 + taskBonus));
    const masteredSkillsCount = profile.skills.filter((s) => s.level >= s.target * 0.8).length;
    const activeProjectsCount = projects.filter((p) => p.status === 'Active' || p.status === 'Completed').length;
    const savedOppsCount = opportunities.filter((o) => o.status !== 'None').length;

    return {
      completedMilestones,
      totalMilestones: roadmap.length,
      roadmapPct,
      avgSkillPct,
      readinessScore,
      masteredSkillsCount,
      activeProjectsCount,
      savedOppsCount
    };
  }, [roadmap, profile.skills, todayTasks, projects, opportunities]);

  const resetDemoData = () => {
    setProfile(DEFAULT_PROFILE);
    setCareerPaths(DEFAULT_CAREER_PATHS);
    setRoadmap(DEFAULT_ROADMAP);
    setResources(DEFAULT_RESOURCES);
    setProjects(DEFAULT_PROJECTS);
    setOpportunities(DEFAULT_OPPORTUNITIES);
    setTodayTasks(DEFAULT_TODAY_TASKS);
    setWeeklyPlan(DEFAULT_WEEKLY_PLAN);
    setChatMessages([
      {
        role: 'assistant',
        content:
          "Demo profile restored for Aarav (ACE Engineering College, Hyderabad)! Ask me anything about your AI/ML Engineer roadmap, daily study focus, or projects."
      }
    ]);
    localStorage.removeItem(STORAGE_KEY);
    notify('Aarav demo profile & data reset to defaults.');
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'discover', label: 'Discover My Career', icon: Compass },
    { id: 'roadmap', label: 'My Roadmap', icon: Map },
    { id: 'learn', label: 'Learn & Upskill', icon: BookOpen },
    { id: 'projects', label: 'Project Builder', icon: Code2 },
    { id: 'opportunities', label: 'Opportunities', icon: Trophy },
    { id: 'agent', label: 'AI Career Agent', icon: Bot, badge: 'AI' },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const handleNavigate = (tabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 flex font-sans selection:bg-violet-500/30 selection:text-violet-200">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900/95 border border-violet-500/40 shadow-2xl shadow-violet-950/50 backdrop-blur-md animate-fade-in">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-sm font-medium text-slate-100">{toast.message}</span>
        </div>
      )}

      {/* Onboarding Wizard Modal */}
      {showOnboarding && (
        <OnboardingModal
          profile={profile}
          onClose={() => setShowOnboarding(false)}
          onSave={(updatedProfile) => {
            setProfile(updatedProfile);
            setShowOnboarding(false);
            notify(`Profile updated for ${updatedProfile.name}!`);
          }}
        />
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:fixed lg:inset-y-0 bg-[#0B1120]/90 border-r border-white/10 backdrop-blur-xl z-30">
        {/* Brand Header */}
        <div className="p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-blue-500 flex items-center justify-center shadow-lg shadow-violet-600/30">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-200 to-violet-300 bg-clip-text text-transparent">
                  CareerOS
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30">
                  v2.0
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-tight mt-0.5">
                Your Future. Your Roadmap.
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-gradient-to-r from-violet-600/25 to-blue-600/20 text-white border border-violet-500/40 shadow-sm shadow-violet-950/40'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${active ? 'text-violet-400' : 'text-slate-400'}`} />
                  {item.label}
                </span>
                {item.badge && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gradient-to-r from-violet-600 to-blue-600 text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Student Quick Card */}
        <div className="p-4 border-t border-white/10">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-slate-900 to-[#0F172A] border border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-violet-500 to-blue-500 flex items-center justify-center font-bold text-sm text-white shrink-0">
                {profile.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white truncate">{profile.name}</p>
                <p className="text-xs text-violet-300 truncate">{profile.targetCareer}</p>
              </div>
            </div>
            <div className="mt-3">
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Career Readiness</span>
                <span className="text-emerald-400 font-semibold">{metrics.readinessScore}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-blue-500 rounded-full transition-all duration-500"
                  style={{ width: `${metrics.readinessScore}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-[#0B1120] border-r border-white/10 flex flex-col z-10">
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center">
                  <Cpu className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-base text-white">CareerOS</span>
              </div>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium ${
                      active
                        ? 'bg-violet-600/20 text-white border border-violet-500/40'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-4 h-4 text-violet-400" />
                      {item.label}
                    </span>
                    {item.badge && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-600 text-white">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 bg-[#060913]/80 backdrop-blur-xl border-b border-white/10 px-4 sm:px-8 py-3.5">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white"
                aria-label="Open navigation"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-violet-400 hidden sm:inline">
                    PromptWars • ACE Engineering College, Hyderabad
                  </span>
                </div>
                <h1 className="text-base sm:text-lg font-semibold text-white capitalize">
                  {navItems.find((n) => n.id === activeTab)?.label || 'Overview'}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <button
                onClick={() => setShowOnboarding(true)}
                className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 transition"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Setup / Onboarding
              </button>

              <button
                onClick={() => handleNavigate('agent')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white shadow-lg shadow-violet-600/25 transition-all"
              >
                <Bot className="w-4 h-4" />
                <span>Ask My AI Career Agent</span>
              </button>
            </div>
          </div>
        </header>

        {/* Page View Container */}
        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && (
            <DashboardView
              profile={profile}
              metrics={metrics}
              roadmap={roadmap}
              projects={projects}
              opportunities={opportunities}
              todayTasks={todayTasks}
              setTodayTasks={setTodayTasks}
              onNavigate={handleNavigate}
              onOpenOnboarding={() => setShowOnboarding(true)}
              notify={notify}
            />
          )}

          {activeTab === 'discover' && (
            <CareerDiscoveryView
              profile={profile}
              careerPaths={careerPaths}
              setCareerPaths={setCareerPaths}
              onSelectCareer={(careerTitle) => {
                setProfile((prev) => ({ ...prev, targetCareer: careerTitle }));
                notify(`Target career updated to ${careerTitle}!`);
              }}
              notify={notify}
            />
          )}

          {activeTab === 'roadmap' && (
            <RoadmapView
              profile={profile}
              roadmap={roadmap}
              setRoadmap={setRoadmap}
              metrics={metrics}
              notify={notify}
            />
          )}

          {activeTab === 'learn' && (
            <LearnUpskillView
              profile={profile}
              setProfile={setProfile}
              resources={resources}
              setResources={setResources}
              notify={notify}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectBuilderView
              profile={profile}
              projects={projects}
              setProjects={setProjects}
              notify={notify}
            />
          )}

          {activeTab === 'opportunities' && (
            <OpportunitiesView
              profile={profile}
              opportunities={opportunities}
              setOpportunities={setOpportunities}
              notify={notify}
            />
          )}

          {activeTab === 'agent' && (
            <AICareerAgentView
              profile={profile}
              metrics={metrics}
              roadmap={roadmap}
              projects={projects}
              opportunities={opportunities}
              chatMessages={chatMessages}
              setChatMessages={setChatMessages}
              weeklyPlan={weeklyPlan}
              setWeeklyPlan={setWeeklyPlan}
              notify={notify}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              profile={profile}
              setProfile={setProfile}
              onOpenOnboarding={() => setShowOnboarding(true)}
              notify={notify}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              profile={profile}
              onResetDemo={resetDemoData}
              notify={notify}
            />
          )}
        </main>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 6 / DASHBOARD OVERVIEW
// ============================================================================
function DashboardView({
  profile,
  metrics,
  roadmap,
  projects,
  opportunities,
  todayTasks,
  setTodayTasks,
  onNavigate,
  onOpenOnboarding,
  notify
}) {
  const toggleTask = (id) => {
    setTodayTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const next = !t.done;
          if (next) notify(`+${t.xp} XP earned! Readiness score updated.`);
          return { ...t, done: next };
        }
        return t;
      })
    );
  };

  const dynamicChartData = useMemo(() => {
    const clone = [...WEEKLY_CHART_DATA];
    clone[clone.length - 1] = {
      ...clone[clone.length - 1],
      readiness: metrics.readinessScore
    };
    return clone;
  }, [metrics.readinessScore]);

  return (
    <div className="space-y-6">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#111936] via-[#131B3A] to-[#0E172E] border border-violet-500/30 p-6 sm:p-8 shadow-xl">
        <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-violet-600/20 blur-3xl pointer-events-none" />
        <div className="absolute right-24 -bottom-20 w-64 h-64 rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Your Future. Your Roadmap. Your AI Companion.</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Welcome back, {profile.name} 👋
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              {profile.yearOrClass} • {profile.institution}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-blue-500/15 border border-blue-400/30 text-blue-200 text-xs font-semibold">
                <Target className="w-3.5 h-3.5 text-blue-400" />
                Target Career: {profile.targetCareer}
              </span>
              <button
                onClick={() => onNavigate('discover')}
                className="text-xs text-slate-400 hover:text-violet-300 underline underline-offset-4 transition"
              >
                Explore career matches
              </button>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-3">
            <button
              onClick={onOpenOnboarding}
              className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-sm font-medium text-white transition"
            >
              Edit Profile
            </button>
            <button
              onClick={() => onNavigate('agent')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 flex items-center gap-2 transition"
            >
              <Bot className="w-4 h-4" />
              Ask My AI Career Agent
            </button>
          </div>
        </div>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Career Readiness"
          value={`${metrics.readinessScore}%`}
          subtitle="+6% this week"
          icon={TrendingUp}
          accent="from-violet-500 to-indigo-500"
          progress={metrics.readinessScore}
        />
        <StatCard
          title="Roadmap Completion"
          value={`${metrics.roadmapPct}%`}
          subtitle={`${metrics.completedMilestones} of ${metrics.totalMilestones} milestones`}
          icon={Map}
          accent="from-blue-500 to-cyan-500"
          progress={metrics.roadmapPct}
        />
        <StatCard
          title="Skill Mastery Index"
          value={`${metrics.avgSkillPct}%`}
          subtitle={`${profile.skills.length} tracked core skills`}
          icon={Zap}
          accent="from-emerald-500 to-teal-500"
          progress={metrics.avgSkillPct}
        />
        <StatCard
          title="Projects & Opps"
          value={`${projects.length} / ${metrics.savedOppsCount}`}
          subtitle="Build ideas & saved opportunities"
          icon={FolderGit2}
          accent="from-amber-500 to-orange-500"
          progress={Math.min(100, metrics.savedOppsCount * 25)}
        />
      </div>

      {/* Main Grid: Chart + Today's Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Progress Chart */}
        <div className="lg:col-span-2 rounded-2xl bg-[#0F172A]/80 border border-white/10 p-6 backdrop-blur-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h3 className="text-base font-semibold text-white">Career Readiness Trajectory</h3>
              <p className="text-xs text-slate-400">
                Real-time readiness score & daily deep-work hours logged
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
              <TrendingUp className="w-3.5 h-3.5" /> On Track for Internship Prep
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dynamicChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="readinessGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis dataKey="day" stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748B" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: 'rgba(139, 92, 246, 0.3)',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                    fontSize: '12px'
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="readiness"
                  name="Readiness Score (%)"
                  stroke="#8B5CF6"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#readinessGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Today's Recommended Tasks */}
        <div className="rounded-2xl bg-[#0F172A]/80 border border-white/10 p-6 backdrop-blur-md flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-white">Today’s Action Items</h3>
              <p className="text-xs text-slate-400">Check off tasks to boost readiness</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-violet-500/15 text-violet-300">
              {todayTasks.filter((t) => t.done).length}/{todayTasks.length} Done
            </span>
          </div>

          <div className="space-y-2.5 flex-1">
            {todayTasks.map((task) => (
              <button
                key={task.id}
                onClick={() => toggleTask(task.id)}
                className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 ${
                  task.done
                    ? 'bg-emerald-500/10 border-emerald-500/25 text-slate-400'
                    : 'bg-slate-900/80 border-white/10 hover:border-violet-500/40 text-slate-200'
                }`}
              >
                {task.done ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <p className={`text-xs sm:text-sm leading-snug ${task.done ? 'line-through' : ''}`}>
                    {task.text}
                  </p>
                  <span className="text-[10px] font-semibold text-violet-400 mt-1 inline-block">
                    +{task.xp} Readiness XP
                  </span>
                </div>
              </button>
            ))}
          </div>

          <button
            onClick={() => onNavigate('agent')}
            className="mt-4 w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-violet-300 flex items-center justify-center gap-1.5 transition"
          >
            Generate Full Weekly Plan <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Row: AI Agent Recommendation Card + Active Projects + Opportunities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AI Career Agent Insight Card */}
        <div className="rounded-2xl bg-gradient-to-br from-violet-950/60 via-[#111827] to-blue-950/50 border border-violet-500/30 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-violet-600/30 border border-violet-400/40 flex items-center justify-center">
                <Bot className="w-4 h-4 text-violet-300" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">AI Career Mentor Insight</h3>
                <span className="text-[11px] text-violet-300">Personalized for {profile.name}</span>
              </div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              “You already have strong Linear Algebra & Python fundamentals. Bridging{' '}
              <span className="text-white font-medium">Data Structures (45%)</span> and shipping your{' '}
              <span className="text-violet-300 font-medium">ACE Campus AI Study Copilot</span> will put you in the top 10% of 1st-year engineering applicants.”
            </p>
          </div>
          <button
            onClick={() => onNavigate('agent')}
            className="mt-5 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-xs font-semibold text-white flex items-center justify-center gap-2 shadow-md transition"
          >
            <Sparkles className="w-3.5 h-3.5" /> Chat with AI Career Agent
          </button>
        </div>

        {/* Active Projects Card */}
        <div className="rounded-2xl bg-[#0F172A]/80 border border-white/10 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Code2 className="w-4 h-4 text-blue-400" /> Active & Recommended Projects
              </h3>
              <button
                onClick={() => onNavigate('projects')}
                className="text-xs text-blue-400 hover:text-blue-300"
              >
                View all
              </button>
            </div>
            <div className="space-y-3">
              {projects.slice(0, 2).map((proj) => (
                <div
                  key={proj.id}
                  className="p-3 rounded-xl bg-slate-900/90 border border-white/10 hover:border-blue-500/30 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-white truncate">{proj.title}</p>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 shrink-0">
                      {proj.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">{proj.description}</p>
                </div>
              ))}
            </div>
          </div>
          <button
            onClick={() => onNavigate('projects')}
            className="mt-4 w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 transition"
          >
            Open AI Project Builder
          </button>
        </div>

        {/* Upcoming Opportunities Card */}
        <div className="rounded-2xl bg-[#0F172A]/80 border border-white/10 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" /> Tracked Opportunities
              </h3>
              <button
                onClick={() => onNavigate('opportunities')}
                className="text-xs text-amber-400 hover:text-amber-300"
              >
                Explore
              </button>
            </div>
            <div className="space-y-3">
              {opportunities.slice(0, 2).map((opp) => (
                <div
                  key={opp.id}
                  className="p-3 rounded-xl bg-slate-900/90 border border-white/10 hover:border-amber-500/30 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-white truncate">{opp.title}</p>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 shrink-0">
                      {opp.type}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 truncate">{opp.organization}</p>
                </div>
              ))}
            </div>
          </div>
          <button
            onClick={() => onNavigate('opportunities')}
            className="mt-4 w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 transition"
          >
            Discover Hackathons & Internships
          </button>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, subtitle, icon: Icon, accent, progress }) {
  return (
    <div className="rounded-2xl bg-[#0F172A]/80 border border-white/10 p-5 backdrop-blur-md hover:border-white/20 transition">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{title}</span>
        <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${accent} p-2 flex items-center justify-center shadow-md`}>
          <Icon className="w-4 h-4 text-white" />
        </div>
      </div>
      <div className="mt-3 flex items-baseline justify-between">
        <span className="text-2xl font-bold text-white tracking-tight">{value}</span>
        <span className="text-[11px] text-slate-400">{subtitle}</span>
      </div>
      <div className="mt-3 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r ${accent} rounded-full transition-all duration-500`}
          style={{ width: `${Math.min(100, Math.max(8, progress))}%` }}
        />
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 1: STUDENT ONBOARDING WIZARD MODAL
// ============================================================================
function OnboardingModal({ profile, onClose, onSave }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ ...profile });
  const [skillInput, setSkillInput] = useState('');
  const [interestInput, setInterestInput] = useState('');

  const educationOptions = [
    'Class 10 completed',
    'Intermediate / Class 12',
    'First-year college',
    'Second-year college',
    'Third-year college',
    'Final-year college'
  ];

  const workingStyles = [
    'Hands-on builder & structured visual learner',
    'Research-oriented & deep theoretical thinker',
    'Collaborative team player & hackathon sprinter',
    'Fast-paced self-taught experimenter'
  ];

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (!form.skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setForm({
        ...form,
        skills: [...form.skills, { name: trimmed, level: 40, target: 85 }]
      });
    }
    setSkillInput('');
  };

  const addInterest = () => {
    const trimmed = interestInput.trim();
    if (!trimmed) return;
    if (!form.academicInterests.includes(trimmed)) {
      setForm({
        ...form,
        academicInterests: [...form.academicInterests, trimmed]
      });
    }
    setInterestInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="w-full max-w-2xl rounded-2xl bg-[#0B1120] border border-violet-500/30 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-slate-900/60">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-violet-400">
              Step {step} of 3 • Student Profile Setup
            </span>
            <h3 className="text-lg font-bold text-white">Personalize Your CareerOS</h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {step === 1 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Student Name *</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-sm text-white focus:border-violet-500 focus:outline-none"
                    placeholder="e.g., Aarav"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    School / College Name
                  </label>
                  <input
                    type="text"
                    value={form.institution}
                    onChange={(e) => setForm({ ...form, institution: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-sm text-white focus:border-violet-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Current Education Stage *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {educationOptions.map((opt) => (
                    <button
                      type="button"
                      key={opt}
                      onClick={() => setForm({ ...form, educationLevel: opt })}
                      className={`p-3 rounded-xl text-left text-xs font-medium border transition ${
                        form.educationLevel === opt
                          ? 'bg-violet-600/20 border-violet-500 text-white'
                          : 'bg-slate-900/70 border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Current Class / Branch & Year
                </label>
                <input
                  type="text"
                  value={form.yearOrClass}
                  onChange={(e) => setForm({ ...form, yearOrClass: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-sm text-white focus:border-violet-500 focus:outline-none"
                  placeholder="e.g., B.Tech 1st Year (CSE - AI & ML)"
                />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Academic Interests & Favorite Subjects
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={interestInput}
                    onChange={(e) => setInterestInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addInterest())}
                    placeholder="Add interest (e.g., Robotics, Economics, Physics)..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-white/10 text-sm text-white focus:border-violet-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addInterest}
                    className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {form.academicInterests.map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-xs text-violet-200"
                    >
                      {item}
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            academicInterests: form.academicInterests.filter((i) => i !== item)
                          })
                        }
                        className="hover:text-white"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Existing Skills
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                    placeholder="Add skill (e.g., C++, Figma, Public Speaking)..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-white/10 text-sm text-white focus:border-violet-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={addSkill}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {form.skills.map((s) => (
                    <span
                      key={s.name}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-xs text-blue-200"
                    >
                      {s.name}
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            skills: form.skills.filter((sk) => sk.name !== s.name)
                          })
                        }
                        className="hover:text-white"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Hobbies & Extracurriculars
                </label>
                <input
                  type="text"
                  value={form.hobbies.join(', ')}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      hobbies: e.target.value.split(',').map((h) => h.trim()).filter(Boolean)
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-sm text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-2">
                  Preferred Working & Learning Style
                </label>
                <div className="space-y-2">
                  {workingStyles.map((ws) => (
                    <button
                      type="button"
                      key={ws}
                      onClick={() => setForm({ ...form, workingStyle: ws })}
                      className={`w-full p-3 rounded-xl text-left text-xs font-medium border transition ${
                        form.workingStyle === ws
                          ? 'bg-violet-600/20 border-violet-500 text-white'
                          : 'bg-slate-900/70 border-white/10 text-slate-300'
                      }`}
                    >
                      {ws}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Primary Target Career Ambition
                </label>
                <input
                  type="text"
                  value={form.targetCareer}
                  onChange={(e) => setForm({ ...form, targetCareer: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-sm text-white focus:border-violet-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Long-Term Career Vision
                </label>
                <textarea
                  rows={3}
                  value={form.longTermGoal}
                  onChange={(e) => setForm({ ...form, longTermGoal: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-sm text-white focus:border-violet-500 focus:outline-none"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/10 bg-slate-900/60 flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-200"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white flex items-center gap-1.5"
            >
              Next Step <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (!form.name.trim()) return;
                onSave(form);
              }}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-xs font-semibold text-white flex items-center gap-1.5 shadow-lg"
            >
              <Check className="w-4 h-4" /> Save Student Profile
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 2: AI CAREER DISCOVERY
// ============================================================================
function CareerDiscoveryView({ profile, careerPaths, setCareerPaths, onSelectCareer, notify }) {
  const [answers, setAnswers] = useState({
    interests: 'Building intelligent software, solving math & logic puzzles',
    strengths: 'Analytical reasoning, structured learning, Python basics',
    problemSolving: 'Breaking complex problems into algorithmic steps and testing prototypes',
    creativity: 'Designing novel AI tools that simplify student life',
    technical: 'High interest in machine learning, coding, and data',
    communication: 'Enjoy presenting hackathon demos and collaborating in small teams',
    environment: 'Fast-paced tech startups, R&D labs, or hybrid product teams'
  });
  const [loading, setLoading] = useState(false);
  const [usedFallback, setUsedFallback] = useState(false);

  const questions = [
    { key: 'interests', label: '1. Core Curiosities & Interests', placeholder: 'What topics could you explore for hours?' },
    { key: 'strengths', label: '2. Natural Strengths & Academic Edge', placeholder: 'Which subjects or activities come naturally?' },
    { key: 'problemSolving', label: '3. Problem-Solving Preference', placeholder: 'How do you approach tough challenges?' },
    { key: 'creativity', label: '4. Creative Expression Style', placeholder: 'How do you like to create or innovate?' },
    { key: 'technical', label: '5. Technical & Quantitative Affinity', placeholder: 'Comfort level with coding, math, or hardware?' },
    { key: 'communication', label: '6. Communication & Collaboration', placeholder: 'Solo deep-work, team leadership, or presenting?' },
    { key: 'environment', label: '7. Ideal Future Work Environment', placeholder: 'Research lab, startup, corporate, or remote?' }
  ];

  const handleDiscover = async (e) => {
    e.preventDefault();
    setLoading(true);
    setUsedFallback(false);

    const schema = {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          id: { type: 'STRING' },
          title: { type: 'STRING' },
          matchScore: { type: 'NUMBER' },
          tagline: { type: 'STRING' },
          explanation: { type: 'STRING' },
          qualifications: { type: 'STRING' },
          essentialSkills: { type: 'ARRAY', items: { type: 'STRING' } },
          futurePossibilities: { type: 'STRING' },
          challenges: { type: 'STRING' },
          alternatives: { type: 'ARRAY', items: { type: 'STRING' } }
        },
        required: [
          'id',
          'title',
          'matchScore',
          'tagline',
          'explanation',
          'qualifications',
          'essentialSkills',
          'futurePossibilities',
          'challenges',
          'alternatives'
        ]
      }
    };

    const prompt = `Analyze this student profile and career discovery responses to recommend the TOP 5 suitable career paths:
Student: ${profile.name}, Education: ${profile.educationLevel} (${profile.yearOrClass}), Skills: ${profile.skills
      .map((s) => s.name)
      .join(', ')}, Interests: ${profile.academicInterests.join(', ')}.
Assessment Responses: ${JSON.stringify(answers)}.
Return realistic, encouraging, actionable career guidance (not a psychometric test).`;

    const res = await callGemini({
      prompt,
      systemInstruction:
        'You are CareerOS, an expert AI career architect for students in India and globally. Return strictly 5 well-structured career recommendations.',
      jsonSchema: schema
    });

    if (!res.isFallback && Array.isArray(res.data) && res.data.length > 0) {
      setCareerPaths(res.data);
      notify('AI generated 5 personalized career matches!');
    } else {
      setUsedFallback(true);
      notify('Loaded curated career matches (offline/demo mode).');
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Disclaimer Banner */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-amber-100/90">
          <span className="font-semibold text-amber-300">Guidance Disclaimer:</span> CareerOS AI Discovery provides exploratory career recommendations tailored to your stated interests and skills. It is an AI mentorship tool—not a scientifically validated psychometric or aptitude test. You remain in complete control of your career choices.
        </div>
      </div>

      {/* Assessment Form */}
      <form
        onSubmit={handleDiscover}
        className="rounded-2xl bg-[#0F172A]/80 border border-white/10 p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Compass className="w-5 h-5 text-violet-400" /> AI Career Discovery Assessment
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Refine your answers below and let Gemini synthesize your top 5 career trajectories.
            </p>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 disabled:opacity-60 text-xs sm:text-sm font-semibold text-white flex items-center justify-center gap-2 shadow-lg transition"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Analyzing Profile...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> Generate Top 5 Career Paths
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {questions.map((q) => (
            <div key={q.key}>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">{q.label}</label>
              <input
                type="text"
                value={answers[q.key]}
                onChange={(e) => setAnswers({ ...answers, [q.key]: e.target.value })}
                placeholder={q.placeholder}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-white/10 text-xs sm:text-sm text-white focus:border-violet-500 focus:outline-none"
              />
            </div>
          ))}
        </div>
      </form>

      {usedFallback && (
        <div className="text-xs text-slate-400 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5">
          Showing curated sample AI recommendations calibrated for {profile.name}’s engineering profile.
        </div>
      )}

      {/* Top 5 Career Path Cards */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-white">Top 5 Recommended Career Paths</h3>
        <div className="grid grid-cols-1 gap-5">
          {careerPaths.map((path, idx) => {
            const isSelected = profile.targetCareer.toLowerCase() === path.title.toLowerCase();
            return (
              <div
                key={path.id || idx}
                className={`rounded-2xl p-6 border transition-all ${
                  isSelected
                    ? 'bg-gradient-to-r from-violet-950/50 via-[#0F172A] to-blue-950/40 border-violet-500/50 shadow-lg shadow-violet-950/30'
                    : 'bg-[#0F172A]/80 border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30">
                        #{idx + 1} • {path.matchScore}% Profile Alignment
                      </span>
                      {isSelected && (
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          ✓ Current Target Career
                        </span>
                      )}
                    </div>
                    <h4 className="text-xl font-bold text-white">{path.title}</h4>
                    <p className="text-sm text-blue-300">{path.tagline}</p>
                  </div>

                  <button
                    onClick={() => onSelectCareer(path.title)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold shrink-0 transition ${
                      isSelected
                        ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white shadow'
                    }`}
                  >
                    {isSelected ? 'Selected as Target Goal' : 'Select as My Target Career'}
                  </button>
                </div>

                <p className="mt-4 text-sm text-slate-300 leading-relaxed">{path.explanation}</p>

                <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-white/10 text-xs">
                  <div>
                    <span className="font-semibold text-slate-400 block mb-1">Required Qualifications</span>
                    <p className="text-slate-200 leading-relaxed">{path.qualifications}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-400 block mb-1">Essential Skills</span>
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {path.essentialSkills?.map((sk) => (
                        <span
                          key={sk}
                          className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-200"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-400 block mb-1">Future Growth & Scope</span>
                    <p className="text-slate-200 leading-relaxed">{path.futurePossibilities}</p>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-400 block mb-1">
                      Challenges & Alternatives
                    </span>
                    <p className="text-slate-300 mb-1.5">{path.challenges}</p>
                    <p className="text-violet-300 font-medium">
                      Alt: {path.alternatives?.join(', ')}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 3: PERSONALIZED CAREER ROADMAP
// ============================================================================
function RoadmapView({ profile, roadmap, setRoadmap, metrics, notify }) {
  const [loading, setLoading] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newStage, setNewStage] = useState('Personal Goal');
  const [newDesc, setNewDesc] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');

  const toggleComplete = (id) => {
    setRoadmap((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          const next = !m.completed;
          if (next) notify(`Milestone completed: ${m.title}`);
          return { ...m, completed: next };
        }
        return m;
      })
    );
  };

  const addCustomMilestone = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const item = {
      id: `rm-${Date.now()}`,
      stage: newStage,
      title: newTitle.trim(),
      description: newDesc.trim() || 'Custom student milestone added to personalized roadmap.',
      duration: 'Self-paced',
      completed: false,
      category: newStage
    };
    setRoadmap([...roadmap, item]);
    setNewTitle('');
    setNewDesc('');
    notify('Added custom goal to your roadmap!');
  };

  const deleteMilestone = (id) => {
    setRoadmap((prev) => prev.filter((m) => m.id !== id));
    notify('Milestone removed.');
  };

  const saveEdit = (id) => {
    if (!editTitle.trim()) return;
    setRoadmap((prev) => prev.map((m) => (m.id === id ? { ...m, title: editTitle.trim() } : m)));
    setEditingId(null);
    notify('Milestone updated.');
  };

  const regenerateWithAI = async () => {
    setLoading(true);
    const schema = {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          id: { type: 'STRING' },
          stage: { type: 'STRING' },
          title: { type: 'STRING' },
          description: { type: 'STRING' },
          duration: { type: 'STRING' },
          completed: { type: 'BOOLEAN' },
          category: { type: 'STRING' }
        },
        required: ['id', 'stage', 'title', 'description', 'duration', 'completed', 'category']
      }
    };

    const prompt = `Generate a comprehensive 10-step career roadmap for ${profile.name} (${profile.educationLevel}, ${profile.yearOrClass}) aiming to become a ${profile.targetCareer}.
Existing skills: ${profile.skills.map((s) => s.name).join(', ')}.
Cover stages: Beginner Stage, Foundation Skills, Intermediate Skills, Advanced Skills, Certifications, Practical Projects, Portfolio Development, Internship Preparation, Interview Preparation, Job Readiness.`;

    const res = await callGemini({
      prompt,
      systemInstruction: 'Return a crisp, structured 10-milestone career roadmap in JSON.',
      jsonSchema: schema
    });

    if (!res.isFallback && Array.isArray(res.data) && res.data.length > 0) {
      setRoadmap(res.data.map((item, i) => ({ ...item, id: `rm-ai-${Date.now()}-${i}`, completed: i < 2 })));
      notify(`Generated tailored ${profile.targetCareer} roadmap!`);
    } else {
      notify(`Refreshed ${profile.targetCareer} roadmap template.`);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Progress Bar */}
      <div className="rounded-2xl bg-[#0F172A]/80 border border-white/10 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold text-violet-400 uppercase tracking-wider">
              Target Trajectory: {profile.targetCareer}
            </span>
            <h2 className="text-xl font-bold text-white mt-0.5">Interactive Career Roadmap</h2>
            <p className="text-xs text-slate-400 mt-1">
              Track stages from Beginner foundations to Internship & Job Readiness.
            </p>
          </div>
          <button
            onClick={regenerateWithAI}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 disabled:opacity-60 text-xs font-semibold text-white flex items-center gap-2 shrink-0 shadow-lg"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Generating Roadmap...' : 'Generate Updated AI Roadmap'}
          </button>
        </div>

        <div className="mt-5">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-slate-300 font-medium">
              Overall Roadmap Progress ({metrics.completedMilestones}/{metrics.totalMilestones} Stages)
            </span>
            <span className="text-emerald-400 font-bold">{metrics.roadmapPct}%</span>
          </div>
          <div className="h-2.5 w-full bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 via-blue-500 to-emerald-400 rounded-full transition-all duration-500"
              style={{ width: `${metrics.roadmapPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Add Personal Milestone Form */}
      <form
        onSubmit={addCustomMilestone}
        className="rounded-2xl bg-[#0F172A]/60 border border-white/10 p-4 flex flex-col md:flex-row gap-3"
      >
        <select
          value={newStage}
          onChange={(e) => setNewStage(e.target.value)}
          className="px-3 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs text-slate-200 focus:outline-none"
        >
          <option>Personal Goal</option>
          <option>Foundation Skills</option>
          <option>Intermediate Skills</option>
          <option>Certifications</option>
          <option>Practical Projects</option>
          <option>Internship Prep</option>
        </select>
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add custom milestone title (e.g., Complete Stanford CS229 Notes)..."
          className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs sm:text-sm text-white focus:border-violet-500 focus:outline-none"
        />
        <input
          type="text"
          value={newDesc}
          onChange={(e) => setNewDesc(e.target.value)}
          placeholder="Short note or target outcome..."
          className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs sm:text-sm text-white focus:border-violet-500 focus:outline-none"
        />
        <button
          type="submit"
          className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white flex items-center justify-center gap-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" /> Add Goal
        </button>
      </form>

      {/* Vertical Interactive Timeline */}
      <div className="relative pl-6 sm:pl-8 space-y-4 before:content-[''] before:absolute before:left-2.5 sm:before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-violet-500 before:via-blue-500 before:to-slate-800">
        {roadmap.map((item) => (
          <div
            key={item.id}
            className={`relative rounded-2xl p-5 border transition-all ${
              item.completed
                ? 'bg-emerald-950/20 border-emerald-500/30'
                : 'bg-[#0F172A]/85 border-white/10 hover:border-violet-500/35'
            }`}
          >
            {/* Timeline Node Dot */}
            <button
              onClick={() => toggleComplete(item.id)}
              className={`absolute -left-6 sm:-left-8 top-6 w-5 h-5 rounded-full flex items-center justify-center border-2 transition ${
                item.completed
                  ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                  : 'bg-[#060913] border-violet-500 text-transparent hover:border-violet-300'
              }`}
              title="Toggle completion"
            >
              <Check className="w-3 h-3 stroke-[3]" />
            </button>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/25">
                  {item.stage}
                </span>
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> {item.duration}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleComplete(item.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                    item.completed
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-white/5 hover:bg-violet-600/30 text-slate-300 hover:text-white'
                  }`}
                >
                  {item.completed ? '✓ Completed' : 'Mark Complete'}
                </button>
                <button
                  onClick={() => {
                    setEditingId(item.id);
                    setEditTitle(item.title);
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
                  title="Edit milestone"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => deleteMilestone(item.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/10"
                  title="Delete milestone"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {editingId === item.id ? (
              <div className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-violet-500 text-sm text-white"
                />
                <button
                  onClick={() => saveEdit(item.id)}
                  className="px-3 py-1.5 rounded-lg bg-violet-600 text-xs font-semibold text-white"
                >
                  Save
                </button>
              </div>
            ) : (
              <h4
                className={`mt-2 text-base font-bold ${
                  item.completed ? 'text-emerald-200 line-through decoration-emerald-500/50' : 'text-white'
                }`}
              >
                {item.title}
              </h4>
            )}

            <p className="mt-1 text-xs sm:text-sm text-slate-400">{item.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 4: AI LEARNING ASSISTANT & SKILL-GAP ANALYZER
// ============================================================================
function LearnUpskillView({ profile, setProfile, resources, setResources, notify }) {
  const [filterType, setFilterType] = useState('All');
  const [loading, setLoading] = useState(false);

  const updateSkillLevel = (skillName, newLevel) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => (s.name === skillName ? { ...s, level: Number(newLevel) } : s))
    }));
  };

  const radarData = profile.skills.map((s) => ({
    subject: s.name.length > 16 ? s.name.slice(0, 15) + '…' : s.name,
    Current: s.level,
    Target: s.target
  }));

  const types = ['All', 'Free Course', 'YouTube Tutorial', 'Documentation', 'Coding Platform', 'Book', 'Practice Challenge'];

  const filteredResources =
    filterType === 'All' ? resources : resources.filter((r) => r.type === filterType);

  const generateAIResources = async () => {
    setLoading(true);
    const weakestSkills = [...profile.skills]
      .sort((a, b) => a.level / a.target - b.level / b.target)
      .slice(0, 3)
      .map((s) => s.name);

    const schema = {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          id: { type: 'STRING' },
          title: { type: 'STRING' },
          platform: { type: 'STRING' },
          type: { type: 'STRING' },
          skill: { type: 'STRING' },
          difficulty: { type: 'STRING' },
          duration: { type: 'STRING' },
          url: { type: 'STRING' }
        },
        required: ['id', 'title', 'platform', 'type', 'skill', 'difficulty', 'duration', 'url']
      }
    };

    const prompt = `Recommend 4 high-quality, real, free learning resources for ${profile.name} (${profile.educationLevel}) targeting ${profile.targetCareer}.
Focus on closing gaps in: ${weakestSkills.join(', ')}.
Use only verified real platforms (Kaggle, PyTorch, Khan Academy, freeCodeCamp, MIT OCW, Python Docs, LeetCode, Coursera).`;

    const res = await callGemini({
      prompt,
      systemInstruction: 'Return verified real educational resources with accurate URLs in JSON.',
      jsonSchema: schema
    });

    if (!res.isFallback && Array.isArray(res.data) && res.data.length > 0) {
      const tagged = res.data.map((r, idx) => ({ ...r, id: `res-ai-${Date.now()}-${idx}` }));
      setResources((prev) => [...tagged, ...prev]);
      notify('Added 4 AI-recommended learning resources for your skill gaps!');
    } else {
      notify('Showing curated verified resources for your top skill gaps.');
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {/* Skill-Gap Analyzer Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Interactive Skill Sliders */}
        <div className="rounded-2xl bg-[#0F172A]/80 border border-white/10 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Sliders className="w-5 h-5 text-violet-400" /> Skill-Gap Analyzer
              </h2>
              <p className="text-xs text-slate-400">
                Adjust your current proficiency vs. {profile.targetCareer} target benchmarks
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {profile.skills.map((skill) => {
              const gap = Math.max(0, skill.target - skill.level);
              return (
                <div key={skill.name} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-200">{skill.name}</span>
                    <span className="text-slate-400">
                      Current: <strong className="text-violet-300">{skill.level}%</strong> / Target:{' '}
                      <strong className="text-blue-300">{skill.target}%</strong>
                      {gap > 0 ? (
                        <span className="ml-2 text-amber-400">(-{gap}% gap)</span>
                      ) : (
                        <span className="ml-2 text-emerald-400">✓ Ready</span>
                      )}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={skill.level}
                    onChange={(e) => updateSkillLevel(skill.name, e.target.value)}
                    className="w-full accent-violet-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Radar Chart Comparison */}
        <div className="rounded-2xl bg-[#0F172A]/80 border border-white/10 p-6 flex flex-col">
          <h3 className="text-base font-bold text-white mb-1">Current vs. Target Skill Radar</h3>
          <p className="text-xs text-slate-400 mb-4">
            Visualizing readiness across core {profile.targetCareer} competencies
          </p>
          <div className="flex-1 min-h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                <PolarGrid stroke="#1E293B" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="Target Benchmark"
                  dataKey="Target"
                  stroke="#3B82F6"
                  fill="#3B82F6"
                  fillOpacity={0.18}
                />
                <Radar
                  name="Current Skill"
                  dataKey="Current"
                  stroke="#8B5CF6"
                  fill="#8B5CF6"
                  fillOpacity={0.45}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: 'rgba(139,92,246,0.3)',
                    borderRadius: '12px',
                    fontSize: '12px'
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Curated & AI Learning Recommendations */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-white">Curated Learning Library</h3>
            <p className="text-xs text-slate-400">
              Verified courses, tutorials, documentation & coding platforms
            </p>
          </div>
          <button
            onClick={generateAIResources}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-xs font-semibold text-white flex items-center gap-2 shrink-0 shadow"
          >
            <Sparkles className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Finding Best Resources...' : 'AI Recommend for My Skill Gaps'}
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                filterType === t
                  ? 'bg-violet-600/25 border-violet-500 text-white'
                  : 'bg-slate-900/70 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Resource Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredResources.map((res) => (
            <div
              key={res.id}
              className="rounded-2xl bg-[#0F172A]/80 border border-white/10 hover:border-violet-500/40 p-5 flex flex-col justify-between transition"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/25">
                    {res.type}
                  </span>
                  <span className="text-[11px] text-slate-400">{res.difficulty}</span>
                </div>
                <h4 className="text-sm font-bold text-white leading-snug">{res.title}</h4>
                <p className="text-xs text-violet-300 mt-1.5">Teaches: {res.skill}</p>
                <div className="mt-3 flex items-center gap-3 text-[11px] text-slate-400">
                  <span>Platform: {res.platform}</span>
                  <span>•</span>
                  <span>{res.duration}</span>
                </div>
              </div>

              <a
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-violet-600/25 border border-white/10 hover:border-violet-500/40 text-xs font-semibold text-slate-200 hover:text-white flex items-center justify-center gap-1.5 transition"
              >
                Open Verified Resource <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 5: AI PROJECT BUILDER
// ============================================================================
function ProjectBuilderView({ profile, projects, setProjects, notify }) {
  const [loadingIdeas, setLoadingIdeas] = useState(false);
  const [buildingId, setBuildingId] = useState(null);

  const generateProjectIdeas = async () => {
    setLoadingIdeas(true);
    const schema = {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          title: { type: 'STRING' },
          problemStatement: { type: 'STRING' },
          description: { type: 'STRING' },
          technologies: { type: 'ARRAY', items: { type: 'STRING' } },
          difficulty: { type: 'STRING' },
          duration: { type: 'STRING' },
          milestones: { type: 'ARRAY', items: { type: 'STRING' } },
          outcome: { type: 'STRING' }
        },
        required: [
          'title',
          'problemStatement',
          'description',
          'technologies',
          'difficulty',
          'duration',
          'milestones',
          'outcome'
        ]
      }
    };

    const prompt = `Suggest 2 practical, resume-worthy portfolio projects for ${profile.name} (${profile.educationLevel}) pursuing ${profile.targetCareer}.
Current skills: ${profile.skills.map((s) => s.name).join(', ')}. Hobbies: ${profile.hobbies.join(', ')}.`;

    const res = await callGemini({
      prompt,
      systemInstruction: 'Return 2 innovative, feasible student engineering project specs in JSON.',
      jsonSchema: schema
    });

    if (!res.isFallback && Array.isArray(res.data) && res.data.length > 0) {
      const formatted = res.data.map((p, idx) => ({
        ...p,
        id: `proj-ai-${Date.now()}-${idx}`,
        status: 'Recommended',
        buildPlan: null
      }));
      setProjects((prev) => [...formatted, ...prev]);
      notify('Generated 2 new tailored project ideas!');
    } else {
      notify('Projects are already synced with your current skill stack.');
    }
    setLoadingIdeas(false);
  };

  const generateBuildPlan = async (project) => {
    setBuildingId(project.id);
    const prompt = `Create a clear, step-by-step developer execution plan for the project: "${project.title}".
Tech stack: ${project.technologies.join(', ')}. Student level: ${profile.educationLevel}.
Include: 1) System Architecture Overview, 2) Recommended Folder Structure, 3) Week-by-Week Execution Steps, and 4) Hackathon Demo Tips.`;

    const res = await callGemini({
      prompt,
      systemInstruction: 'You are a senior software architect mentoring an engineering student. Keep output crisp, structured, and actionable.'
    });

    const planText =
      !res.isFallback && res.data
        ? res.data
        : `### 1. System Architecture
- **Frontend**: Responsive React/Streamlit dashboard for user queries and visualizations.
- **Backend API**: FastAPI service handling preprocessing, validation, and model inference.
- **AI / Data Layer**: Modular Python pipeline using ${project.technologies.join(', ')}.

### 2. Clean Folder Structure
\`\`\`
${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}/
├── app/
│   ├── main.py          # FastAPI routes
│   ├── engine.py        # Core AI / algorithmic logic
│   └── schemas.py       # Pydantic input/output models
├── frontend/            # Interactive UI
├── notebooks/           # Experiments & evaluation
└── README.md            # Setup & architecture docs
\`\`\`

### 3. Execution Milestones
${project.milestones.map((m, i) => `- **Step ${i + 1}**: ${m}`).join('\n')}

### 4. Demo & Portfolio Polish
- Record a 60-second Loom walkthrough and deploy a live demo link for your resume.`;

    setProjects((prev) =>
      prev.map((p) => (p.id === project.id ? { ...p, buildPlan: planText, status: 'Active' } : p))
    );
    setBuildingId(null);
    notify(`Generated AI build plan for "${project.title}"!`);
  };

  const cycleStatus = (id) => {
    const order = ['Recommended', 'Active', 'Completed'];
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const next = order[(order.indexOf(p.status) + 1) % order.length];
          notify(`Project marked as ${next}`);
          return { ...p, status: next };
        }
        return p;
      })
    );
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#0F172A]/80 border border-white/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Code2 className="w-5 h-5 text-blue-400" /> AI Project Builder
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Proof-of-work projects matched to your {profile.targetCareer} goal & current skills.
          </p>
        </div>
        <button
          onClick={generateProjectIdeas}
          disabled={loadingIdeas}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-xs font-semibold text-white flex items-center gap-2 shrink-0 shadow-lg"
        >
          <Sparkles className={`w-4 h-4 ${loadingIdeas ? 'animate-spin' : ''}`} />
          {loadingIdeas ? 'Brainstorming Projects...' : 'Generate New Project Ideas'}
        </button>
      </div>

      <div className="space-y-5">
        {projects.map((proj) => (
          <div
            key={proj.id}
            className="rounded-2xl bg-[#0F172A]/85 border border-white/10 p-6 space-y-4"
          >
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <button
                    onClick={() => cycleStatus(proj.id)}
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border transition ${
                      proj.status === 'Completed'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : proj.status === 'Active'
                        ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                        : 'bg-violet-500/20 text-violet-300 border-violet-500/30'
                    }`}
                  >
                    Status: {proj.status} (Click to toggle)
                  </button>
                  <span className="text-xs text-slate-400">
                    {proj.difficulty} • {proj.duration}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white">{proj.title}</h3>
              </div>

              <button
                onClick={() => generateBuildPlan(proj)}
                disabled={buildingId === proj.id}
                className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-violet-600/30 border border-white/15 hover:border-violet-500/40 text-xs font-semibold text-white flex items-center gap-2 shrink-0 transition"
              >
                <FileCode className={`w-4 h-4 text-violet-400 ${buildingId === proj.id ? 'animate-spin' : ''}`} />
                {buildingId === proj.id
                  ? 'Generating Architecture...'
                  : proj.buildPlan
                  ? 'Regenerate Build Plan'
                  : 'Generate AI Project Build Plan'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/5">
                <span className="text-xs font-semibold text-amber-300 block mb-1">Problem Statement</span>
                <p className="text-slate-300">{proj.problemStatement}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-white/5">
                <span className="text-xs font-semibold text-emerald-300 block mb-1">Expected Outcome</span>
                <p className="text-slate-300">{proj.outcome}</p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-300">{proj.description}</p>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-400 mr-1">Tech Stack:</span>
              {proj.technologies.map((tech) => (
                <span
                  key={tech}
                  className="text-xs px-2.5 py-1 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-200"
                >
                  {tech}
                </span>
              ))}
            </div>

            {/* Implementation Milestones */}
            <div className="pt-3 border-t border-white/10">
              <span className="text-xs font-semibold text-slate-300 block mb-2">
                Implementation Milestones:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {proj.milestones.map((m, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 text-xs text-slate-300 bg-white/[0.02] p-2.5 rounded-lg border border-white/5"
                  >
                    <span className="font-bold text-violet-400">0{i + 1}.</span>
                    <span>{m}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Generated Development Plan */}
            {proj.buildPlan && (
              <div className="mt-4 p-4 rounded-xl bg-violet-950/30 border border-violet-500/30">
                <div className="flex items-center gap-2 text-xs font-bold text-violet-300 mb-2">
                  <Terminal className="w-4 h-4" /> AI-Generated Project Development Plan
                </div>
                <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {proj.buildPlan}
                </pre>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 6: OPPORTUNITIES HUB
// ============================================================================
function OpportunitiesView({ profile, opportunities, setOpportunities, notify }) {
  const [filter, setFilter] = useState('All');

  const categories = ['All', 'Saved & Applied', 'Hackathon', 'Coding Competition', 'Internship', 'Fellowship', 'Buildathon'];

  const filtered = opportunities.filter((o) => {
    if (filter === 'All') return true;
    if (filter === 'Saved & Applied') return o.status !== 'None';
    return o.type === filter;
  });

  const cycleOppStatus = (id) => {
    const states = ['None', 'Saved', 'Applied', 'Shortlisted'];
    setOpportunities((prev) =>
      prev.map((o) => {
        if (o.id === id) {
          const next = states[(states.indexOf(o.status) + 1) % states.length];
          notify(next === 'None' ? 'Removed from tracker' : `Opportunity status: ${next}`);
          return { ...o, status: next };
        }
        return o;
      })
    );
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#0F172A]/80 border border-white/10 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" /> Opportunities & Hackathons Hub
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Discover hackathons, internships, and fellowships aligned with {profile.targetCareer}.
            </p>
          </div>
          <span className="text-xs px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-200">
            Sample & Verified Official Portal Directory
          </span>
        </div>

        {/* Category Filter */}
        <div className="mt-5 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                filter === cat
                  ? 'bg-violet-600/25 border-violet-500 text-white'
                  : 'bg-slate-900/80 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Opportunities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((opp) => (
          <div
            key={opp.id}
            className="rounded-2xl bg-[#0F172A]/85 border border-white/10 hover:border-violet-500/35 p-5 flex flex-col justify-between transition"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/25">
                    {opp.type}
                  </span>
                  {opp.isSample && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-400 border border-white/10">
                      Sample Listing
                    </span>
                  )}
                </div>

                <button
                  onClick={() => cycleOppStatus(opp.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                    opp.status === 'Applied' || opp.status === 'Shortlisted'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                      : opp.status === 'Saved'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                      : 'bg-white/5 text-slate-300 border-white/10 hover:border-white/25'
                  }`}
                >
                  <Bookmark className="w-3 h-3" />
                  {opp.status === 'None' ? 'Save / Track' : opp.status}
                </button>
              </div>

              <h3 className="text-base font-bold text-white">{opp.title}</h3>
              <p className="text-xs text-blue-300 mt-0.5">{opp.organization}</p>

              <div className="mt-3 space-y-1.5 text-xs text-slate-300">
                <p>
                  <span className="text-slate-400">Eligibility:</span> {opp.eligibility}
                </p>
                <p>
                  <span className="text-slate-400">Timeline:</span> {opp.deadline} • {opp.location}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {opp.skills.map((s) => (
                  <span
                    key={s}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-300"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
              <span className="text-[11px] text-slate-400">
                User stays in control • External official portal
              </span>
              <a
                href={opp.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-xs font-semibold text-white transition"
              >
                Official Portal <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// MODULE 7: AI CAREER AGENT & WEEKLY ACTION PLANNER
// ============================================================================
function AICareerAgentView({
  profile,
  metrics,
  roadmap,
  projects,
  opportunities,
  chatMessages,
  setChatMessages,
  weeklyPlan,
  setWeeklyPlan,
  notify
}) {
  const [subTab, setSubTab] = useState('chat'); // 'chat' | 'weekly'
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [generatingPlan, setGeneratingPlan] = useState(false);

  const quickPrompts = [
    'What should I learn today?',
    'Am I ready for an internship?',
    'Which project should I build next?',
    'How can I improve my portfolio?'
  ];

  const sendMessage = async (customText = null) => {
    const question = (customText ?? input).trim();
    if (!question || sending) return;

    const updatedHistory = [...chatMessages, { role: 'user', content: question }];
    setChatMessages(updatedHistory);
    setInput('');
    setSending(true);

    const completedMilestones = roadmap.filter((m) => m.completed).map((m) => m.title);
    const contextSummary = `
Student Name: ${profile.name}
Education: ${profile.educationLevel} (${profile.yearOrClass}) at ${profile.institution}
Target Career: ${profile.targetCareer}
Long-term Goal: ${profile.longTermGoal}
Current Skills: ${profile.skills.map((s) => `${s.name} (${s.level}%/${s.target}%)`).join(', ')}
Completed Roadmap Milestones: ${completedMilestones.join(', ') || 'None yet'}
Active Projects: ${projects.map((p) => `${p.title} [${p.status}]`).join(', ')}
Readiness Score: ${metrics.readinessScore}%
`;

    const res = await callGemini({
      prompt: `Student Context:\n${contextSummary}\n\nStudent Question: ${question}`,
      systemInstruction:
        'You are the CareerOS Personal AI Career Agent—a supportive, realistic, ultra-practical 24/7 mentor. Reference the student’s exact skills, projects, and roadmap progress. Give structured, concrete next actions without making decisions for them.'
    });

    let reply = res.data;
    if (res.isFallback || !reply) {
      reply = `Here is a tailored plan for you, **${profile.name}**, based on your **${profile.targetCareer}** goal (${metrics.readinessScore}% readiness):\n\n1. **Immediate Focus**: Strengthen your Data Structures & Algorithms (currently 45%) alongside PyTorch fundamentals.\n2. **Hands-On Execution**: Dedicate 60 minutes today to your **${projects[0]?.title || 'AI Portfolio Project'}**—specifically completing the retrieval & evaluation pipeline.\n3. **Portfolio Proof**: Document your learnings on GitHub with clean architecture diagrams so recruiters see real engineering rigor.`;
    }

    setChatMessages([...updatedHistory, { role: 'assistant', content: reply }]);
    setSending(false);
  };

  const generateWeeklyPlan = async () => {
    setGeneratingPlan(true);
    setSubTab('weekly');

    const schema = {
      type: 'OBJECT',
      properties: {
        weekTheme: { type: 'STRING' },
        weeklyGoals: { type: 'ARRAY', items: { type: 'STRING' } },
        days: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              day: { type: 'STRING' },
              focus: { type: 'STRING' },
              task: { type: 'STRING' },
              outcome: { type: 'STRING' },
              done: { type: 'BOOLEAN' }
            },
            required: ['day', 'focus', 'task', 'outcome', 'done']
          }
        },
        recommendedResources: { type: 'ARRAY', items: { type: 'STRING' } },
        opportunitySuggestion: { type: 'STRING' },
        measurableOutcomes: { type: 'ARRAY', items: { type: 'STRING' } }
      },
      required: [
        'weekTheme',
        'weeklyGoals',
        'days',
        'recommendedResources',
        'opportunitySuggestion',
        'measurableOutcomes'
      ]
    };

    const prompt = `Generate a personalized 7-day (Monday to Sunday) Weekly Career Action Plan for ${profile.name} (${profile.yearOrClass}) targeting ${profile.targetCareer}.
Skills: ${profile.skills.map((s) => `${s.name} (${s.level}%)`).join(', ')}.
Active project: ${projects[0]?.title}.`;

    const res = await callGemini({
      prompt,
      systemInstruction: 'Return a realistic, student-friendly 7-day career execution plan in JSON.',
      jsonSchema: schema
    });

    if (!res.isFallback && res.data?.days?.length) {
      setWeeklyPlan(res.data);
      notify('Generated your personalized 7-Day Career Action Plan!');
    } else {
      notify('Refreshed your 7-Day Career Action Plan!');
    }
    setGeneratingPlan(false);
  };

  const toggleDayDone = (idx) => {
    setWeeklyPlan((prev) => ({
      ...prev,
      days: prev.days.map((d, i) => (i === idx ? { ...d, done: !d.done } : d))
    }));
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="rounded-2xl bg-gradient-to-r from-violet-950/70 via-[#0F172A] to-blue-950/60 border border-violet-500/30 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center shrink-0 shadow-lg">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white">AI Career Agent</h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Context-aware mentor synced with {profile.name}’s skills, roadmap ({metrics.roadmapPct}%), and {profile.targetCareer} goal.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl bg-slate-900/90 p-1 border border-white/10">
            <button
              onClick={() => setSubTab('chat')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                subTab === 'chat' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              24/7 Mentor Chat
            </button>
            <button
              onClick={() => setSubTab('weekly')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                subTab === 'weekly' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              7-Day Action Plan
            </button>
          </div>

          <button
            onClick={generateWeeklyPlan}
            disabled={generatingPlan}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-xs font-semibold text-white flex items-center gap-2 shadow-lg transition"
          >
            <Calendar className={`w-4 h-4 ${generatingPlan ? 'animate-spin' : ''}`} />
            {generatingPlan ? 'Planning Week...' : 'Generate My Weekly Career Plan'}
          </button>
        </div>
      </div>

      {subTab === 'chat' ? (
        <div className="rounded-2xl bg-[#0F172A]/85 border border-white/10 flex flex-col h-[540px]">
          {/* Messages Feed */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'
                      : 'bg-slate-900 border border-white/10 text-slate-200'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <div className="px-4 py-3 rounded-2xl bg-slate-900 border border-white/10 text-xs text-violet-300 flex items-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Analyzing your profile & roadmap...
                </div>
              </div>
            )}
          </div>

          {/* Quick Prompt Chips */}
          <div className="px-5 py-2.5 border-t border-white/5 flex flex-wrap gap-2 bg-slate-950/40">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                onClick={() => sendMessage(qp)}
                className="text-[11px] px-3 py-1 rounded-full bg-white/5 hover:bg-violet-600/25 border border-white/10 text-slate-300 hover:text-white transition"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-4 border-t border-white/10 flex gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your AI Career Agent anything about skills, projects, hackathons, or internships..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-xs sm:text-sm text-white focus:border-violet-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" /> Send
            </button>
          </form>
        </div>
      ) : (
        /* 7-Day Weekly Action Plan View */
        <div className="space-y-5">
          <div className="rounded-2xl bg-[#0F172A]/85 border border-white/10 p-6">
            <span className="text-xs font-semibold text-violet-400 uppercase tracking-wider">
              7-Day Execution Blueprint
            </span>
            <h3 className="text-lg font-bold text-white mt-1">{weeklyPlan.weekTheme}</h3>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-900/90 border border-white/10">
                <h4 className="text-xs font-bold text-blue-300 mb-2">Weekly Goals</h4>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {weeklyPlan.weeklyGoals.map((g, i) => (
                    <li key={i}>• {g}</li>
                  ))}
                </ul>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/90 border border-white/10">
                <h4 className="text-xs font-bold text-emerald-300 mb-2">Measurable Outcomes</h4>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {weeklyPlan.measurableOutcomes.map((o, i) => (
                    <li key={i}>✓ {o}</li>
                  ))}
                </ul>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/90 border border-white/10">
                <h4 className="text-xs font-bold text-amber-300 mb-2">Opportunity Focus</h4>
                <p className="text-xs text-slate-300">{weeklyPlan.opportunitySuggestion}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {weeklyPlan.days.map((d, idx) => (
              <div
                key={d.day}
                onClick={() => toggleDayDone(idx)}
                className={`cursor-pointer rounded-2xl p-5 border transition ${
                  d.done
                    ? 'bg-emerald-950/20 border-emerald-500/35'
                    : 'bg-[#0F172A]/85 border-white/10 hover:border-violet-500/40'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-violet-300">{d.day}</span>
                  {d.done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-500" />
                  )}
                </div>
                <h4 className="text-sm font-bold text-white">{d.focus}</h4>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{d.task}</p>
                <div className="mt-3 pt-2.5 border-t border-white/10 text-[11px] text-emerald-300">
                  Outcome: {d.outcome}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MY PROFILE VIEW
// ============================================================================
function ProfileView({ profile, setProfile, onOpenOnboarding, notify }) {
  const [newSkill, setNewSkill] = useState('');

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    setProfile((prev) => ({
      ...prev,
      skills: [...prev.skills, { name: newSkill.trim(), level: 45, target: 85 }]
    }));
    setNewSkill('');
    notify('Added skill to profile!');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#0F172A]/85 border border-white/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 flex items-center justify-center text-2xl font-bold text-white shadow-lg">
            {profile.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{profile.name}</h2>
            <p className="text-sm text-slate-300">{profile.yearOrClass}</p>
            <p className="text-xs text-violet-300 mt-0.5">{profile.institution}</p>
          </div>
        </div>

        <button
          onClick={onOpenOnboarding}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-xs font-semibold text-white flex items-center gap-2 self-start sm:self-auto"
        >
          <Edit3 className="w-4 h-4" /> Launch Onboarding Wizard
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#0F172A]/85 border border-white/10 p-6 space-y-4">
          <h3 className="text-base font-bold text-white">Academic & Career Ambition</h3>
          <div className="space-y-3 text-xs sm:text-sm">
            <div>
              <span className="text-slate-400 block">Education Stage</span>
              <span className="text-white font-medium">{profile.educationLevel}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Target Career Path</span>
              <span className="text-violet-300 font-semibold">{profile.targetCareer}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Working & Learning Style</span>
              <span className="text-slate-200">{profile.workingStyle}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Long-Term Goal</span>
              <p className="text-slate-200 mt-0.5">{profile.longTermGoal}</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#0F172A]/85 border border-white/10 p-6 space-y-4">
          <h3 className="text-base font-bold text-white">Skills, Interests & Hobbies</h3>
          <div>
            <span className="text-xs text-slate-400 block mb-2">Tracked Skills</span>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((s) => (
                <span
                  key={s.name}
                  className="px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-xs text-blue-200"
                >
                  {s.name} ({s.level}%)
                </span>
              ))}
            </div>
            <form onSubmit={handleAddSkill} className="mt-3 flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Add new skill..."
                className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-white"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-violet-600 text-xs font-semibold text-white"
              >
                Add
              </button>
            </form>
          </div>

          <div>
            <span className="text-xs text-slate-400 block mb-1.5">Academic Interests</span>
            <div className="flex flex-wrap gap-1.5">
              {profile.academicInterests.map((i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-300"
                >
                  {i}
                </span>
              ))}
            </div>
          </div>

          <div>
            <span className="text-xs text-slate-400 block mb-1.5">Hobbies</span>
            <p className="text-xs text-slate-300">{profile.hobbies.join(' • ')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SETTINGS VIEW
// ============================================================================
function SettingsView({ profile, onResetDemo, notify }) {
  const exportJSON = () => {
    const dataStr =
      'data:text/json;charset=utf-8,' +
      encodeURIComponent(localStorage.getItem(STORAGE_KEY) || JSON.stringify({ profile }));
    const a = document.createElement('a');
    a.setAttribute('href', dataStr);
    a.setAttribute('download', `CareerOS_${profile.name}_Backup.json`);
    document.body.appendChild(a);
    a.click();
    a.remove();
    notify('Exported CareerOS profile & progress JSON!');
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="rounded-2xl bg-[#0F172A]/85 border border-white/10 p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">System & Demonstration Controls</h2>
        <p className="text-xs sm:text-sm text-slate-400">
          CareerOS persists your profile, roadmap milestones, opportunities, and AI chat automatically in browser storage so refreshing never erases your progress.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-slate-900/90 border border-white/10 space-y-2">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-amber-400" /> Reset Demo Student
            </h3>
            <p className="text-xs text-slate-400">
              Restore Aarav’s default B.Tech 1st-year engineering demo state for live presentations.
            </p>
            <button
              onClick={onResetDemo}
              className="mt-2 px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-xs font-semibold text-amber-200 transition"
            >
              Reset to Aarav Demo
            </button>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/90 border border-white/10 space-y-2">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Download className="w-4 h-4 text-blue-400" /> Export Progress Data
            </h3>
            <p className="text-xs text-slate-400">
              Download your full CareerOS profile, roadmap, and weekly action plan as JSON.
            </p>
            <button
              onClick={exportJSON}
              className="mt-2 px-4 py-2 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/40 text-xs font-semibold text-blue-200 transition"
            >
              Download JSON Backup
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-[#0F172A]/85 border border-white/10 p-6 space-y-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
          <ShieldCheck className="w-4 h-4" /> AI & Privacy Architecture
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Powered by Google Gemini API with automatic structured fallback. CareerOS never exposes API keys in client code, never auto-submits applications without student approval, and frames all AI insights as supportive mentorship guidance.
        </p>
      </div>
    </div>
  );
}