// ── COURSES ───────────────────────────────────────
export const courses = [
  {
    id: 1,
    title: 'Full Stack Web Development',
    category: 'Development',
    difficulty: 'Beginner',
    instructor: 'Sarah Johnson',
    instructorEmail: 'sarah@learnhub.com',
    duration: 42,
    enrolled: 320,
    rating: 4.8,
    thumbnailUrl: '/src/image/laptop.jfif',
    description: 'Learn HTML, CSS, JavaScript, React, and Node.js from scratch with hands-on projects.',
    modules: [
      { id: 1, title: 'Introduction to HTML', duration: 3,  type: 'Video'      },
      { id: 2, title: 'CSS Fundamentals',     duration: 4,  type: 'Video'      },
      { id: 3, title: 'JavaScript Basics',    duration: 6,  type: 'Video'      },
      { id: 4, title: 'React Essentials',     duration: 8,  type: 'Video'      },
      { id: 5, title: 'Final Project',        duration: 5,  type: 'Assignment' },
    ],
    progress: 65, completionRate: 72,
  },
  {
    id: 2,
    title: 'UI/UX Design Masterclass',
    category: 'Design',
    difficulty: 'Intermediate',
    instructor: 'Maria Chen',
    instructorEmail: 'maria@learnhub.com',
    duration: 28,
    enrolled: 215,
    rating: 4.7,
    thumbnailUrl: '/src/image/ux_ui.png',
    description: 'Master Figma, design systems, prototyping, and user research.',
    modules: [
      { id: 1, title: 'Design Thinking', duration: 3, type: 'Video'      },
      { id: 2, title: 'Figma Basics',    duration: 5, type: 'Video'      },
      { id: 3, title: 'Wireframing',     duration: 4, type: 'Video'      },
      { id: 4, title: 'Prototyping',     duration: 6, type: 'Video'      },
    ],
    progress: 40, completionRate: 58,
  },
  {
    id: 3,
    title: 'Machine Learning with Python',
    category: 'Data Science',
    difficulty: 'Advanced',
    instructor: 'Dr. Alan Park',
    instructorEmail: 'alan@learnhub.com',
    duration: 56,
    enrolled: 180,
    rating: 4.9,
    thumbnailUrl: '',
    description: 'Deep dive into ML algorithms, neural networks, and data pipelines using Python.',
    modules: [
      { id: 1, title: 'Python Review',       duration: 4,  type: 'Video'      },
      { id: 2, title: 'NumPy & Pandas',      duration: 6,  type: 'Video'      },
      { id: 3, title: 'Supervised Learning', duration: 10, type: 'Video'      },
      { id: 4, title: 'ML Project',          duration: 8,  type: 'Assignment' },
    ],
    progress: 25, completionRate: 45,
  },
  {
    id: 4,
    title: 'Digital Marketing Strategy',
    category: 'Marketing',
    difficulty: 'Beginner',
    instructor: 'Lisa Müller',
    instructorEmail: 'lisa@learnhub.com',
    duration: 32,
    enrolled: 410,
    rating: 4.6,
    thumbnailUrl: '',
    description: 'Learn SEO, social media marketing, email campaigns, and analytics.',
    modules: [
      { id: 1, title: 'Marketing Basics',  duration: 4, type: 'Video' },
      { id: 2, title: 'SEO Fundamentals', duration: 5, type: 'Video' },
      { id: 3, title: 'Social Media Ads', duration: 6, type: 'Video' },
    ],
    progress: 80, completionRate: 88,
  },
  {
    id: 5,
    title: 'Cybersecurity Essentials',
    category: 'Security',
    difficulty: 'Intermediate',
    instructor: 'Kevin Tran',
    instructorEmail: 'kevin@learnhub.com',
    duration: 60,
    enrolled: 150,
    rating: 4.8,
    thumbnailUrl: '',
    description: 'Understand ethical hacking, penetration testing, and network security.',
    modules: [
      { id: 1, title: 'Network Basics',        duration: 5, type: 'Video'      },
      { id: 2, title: 'Ethical Hacking Intro', duration: 8, type: 'Video'      },
      { id: 3, title: 'Security Lab',          duration: 6, type: 'Assignment' },
    ],
    progress: 55, completionRate: 60,
  },
  {
    id: 6,
    title: 'Data Analytics with Power BI',
    category: 'Data Science',
    difficulty: 'Beginner',
    instructor: 'Amara Osei',
    instructorEmail: 'amara@learnhub.com',
    duration: 38,
    enrolled: 275,
    rating: 4.5,
    thumbnailUrl: '',
    description: 'Master Power BI dashboards, DAX formulas, and data visualization.',
    modules: [
      { id: 1, title: 'Power BI Intro',    duration: 4, type: 'Video'      },
      { id: 2, title: 'DAX Basics',        duration: 6, type: 'Video'      },
      { id: 3, title: 'Dashboard Design',  duration: 7, type: 'Video'      },
      { id: 4, title: 'Analytics Project', duration: 5, type: 'Assignment' },
    ],
    progress: 90, completionRate: 92,
  },
]

// ── STUDENTS ──────────────────────────────────────
export const students = [
  { id: 1, name: 'Kwame Asante',     email: 'kwame@student.com',  enrolledCourses: [1, 2], progress: 65, grade: 'A',  joinDate: '2024-01-10', status: 'Active'   },
  { id: 2, name: 'Amina Diallo',     email: 'amina@student.com',  enrolledCourses: [1, 3], progress: 45, grade: 'B',  joinDate: '2024-02-05', status: 'Active'   },
  { id: 3, name: 'James Okafor',     email: 'james@student.com',  enrolledCourses: [4],    progress: 80, grade: 'A',  joinDate: '2024-01-20', status: 'Active'   },
  { id: 4, name: 'Sophie Nakamura',  email: 'sophie@student.com', enrolledCourses: [2, 5], progress: 30, grade: 'C',  joinDate: '2024-03-01', status: 'Inactive' },
  { id: 5, name: 'Carlos Rivera',    email: 'carlos@student.com', enrolledCourses: [1, 4], progress: 90, grade: 'A+', joinDate: '2024-01-05', status: 'Active'   },
  { id: 6, name: 'Fatima Al-Hassan', email: 'fatima@student.com', enrolledCourses: [3, 6], progress: 55, grade: 'B+', joinDate: '2024-02-15', status: 'Active'   },
]

// ── TEACHERS ──────────────────────────────────────
export const teachers = [
  { id: 1, name: 'Sarah Johnson', email: 'sarah@learnhub.com', subject: 'Web Development', courses: 1, students: 320, rating: 4.8, joinDate: '2023-06-01', status: 'Active' },
  { id: 2, name: 'Maria Chen',    email: 'maria@learnhub.com', subject: 'UI/UX Design',    courses: 1, students: 215, rating: 4.7, joinDate: '2023-07-15', status: 'Active' },
  { id: 3, name: 'Dr. Alan Park', email: 'alan@learnhub.com',  subject: 'Data Science',    courses: 1, students: 180, rating: 4.9, joinDate: '2023-05-10', status: 'Active' },
  { id: 4, name: 'Lisa Müller',   email: 'lisa@learnhub.com',  subject: 'Marketing',       courses: 1, students: 410, rating: 4.6, joinDate: '2023-08-20', status: 'Active' },
  { id: 5, name: 'Kevin Tran',    email: 'kevin@learnhub.com', subject: 'Cybersecurity',   courses: 1, students: 150, rating: 4.8, joinDate: '2023-09-01', status: 'Active' },
  { id: 6, name: 'Amara Osei',    email: 'amara@learnhub.com', subject: 'Data Analytics',  courses: 1, students: 275, rating: 4.5, joinDate: '2023-10-05', status: 'Active' },
]

// ── ASSIGNMENTS ───────────────────────────────────
export const assignments = [
  {
    id: 1,
    title: 'Build a Responsive Portfolio',
    courseId: 1,
    courseName: 'Full Stack Web Development',
    instructor: 'Sarah Johnson',
    instructorEmail: 'sarah@learnhub.com',
    dueDate: '2025-04-30',
    maxGrade: 100,
    description: 'Create a fully responsive personal portfolio using HTML, CSS, and JavaScript.',
    submissions: [
      { studentId: 1, studentName: 'Kwame Asante',  file: 'portfolio.zip',    grade: 88,   status: 'Graded'    },
      { studentId: 2, studentName: 'Amina Diallo',  file: 'my_portfolio.zip', grade: null, status: 'Submitted' },
      { studentId: 5, studentName: 'Carlos Rivera', file: 'carlos.zip',       grade: 95,   status: 'Graded'    },
    ],
  },
  {
    id: 2,
    title: 'Figma Prototype Design',
    courseId: 2,
    courseName: 'UI/UX Design Masterclass',
    instructor: 'Maria Chen',
    instructorEmail: 'maria@learnhub.com',
    dueDate: '2025-05-10',
    maxGrade: 100,
    description: 'Design a mobile app prototype in Figma with at least 5 screens.',
    submissions: [
      { studentId: 1, studentName: 'Kwame Asante',    file: 'design.pdf',    grade: 92,   status: 'Graded'    },
      { studentId: 4, studentName: 'Sophie Nakamura', file: 'prototype.pdf', grade: null, status: 'Submitted' },
    ],
  },
  {
    id: 3,
    title: 'ML Classification Project',
    courseId: 3,
    courseName: 'Machine Learning with Python',
    instructor: 'Dr. Alan Park',
    instructorEmail: 'alan@learnhub.com',
    dueDate: '2025-05-20',
    maxGrade: 100,
    description: 'Train and evaluate a classification model on the provided dataset.',
    submissions: [
      { studentId: 2, studentName: 'Amina Diallo',     file: 'ml_project.ipynb',   grade: 78,   status: 'Graded'    },
      { studentId: 6, studentName: 'Fatima Al-Hassan', file: 'classification.pdf', grade: null, status: 'Submitted' },
    ],
  },
]

// ── ANALYTICS DATA ────────────────────────────────
export const progressData = [
  { month: 'Sep', kwame: 10, amina: 5,  james: 20, carlos: 15 },
  { month: 'Oct', kwame: 25, amina: 15, james: 35, carlos: 40 },
  { month: 'Nov', kwame: 40, amina: 25, james: 50, carlos: 60 },
  { month: 'Dec', kwame: 50, amina: 30, james: 65, carlos: 75 },
  { month: 'Jan', kwame: 60, amina: 40, james: 75, carlos: 85 },
  { month: 'Feb', kwame: 65, amina: 45, james: 80, carlos: 90 },
]

export const popularityData = [
  { name: 'Full Stack',    students: 320 },
  { name: 'UI/UX Design', students: 215 },
  { name: 'ML Python',    students: 180 },
  { name: 'Marketing',    students: 410 },
  { name: 'Cybersecurity',students: 150 },
  { name: 'Power BI',     students: 275 },
]

export const completionData = [
  { name: 'Full Stack',    rate: 72 },
  { name: 'UI/UX Design', rate: 58 },
  { name: 'ML Python',    rate: 45 },
  { name: 'Marketing',    rate: 88 },
  { name: 'Cybersecurity',rate: 60 },
  { name: 'Power BI',     rate: 92 },
]

export const instructorActivity = [
  { month: 'Sep', sarah: 8,  maria: 6,  alan: 10, lisa: 7  },
  { month: 'Oct', sarah: 12, maria: 9,  alan: 14, lisa: 10 },
  { month: 'Nov', sarah: 10, maria: 11, alan: 12, lisa: 8  },
  { month: 'Dec', sarah: 14, maria: 8,  alan: 16, lisa: 12 },
  { month: 'Jan', sarah: 16, maria: 13, alan: 18, lisa: 14 },
  { month: 'Feb', sarah: 18, maria: 15, alan: 20, lisa: 16 },
]

export const summaryStats = {
  totalCourses:     6,
  totalStudents:    6,
  totalTeachers:    6,
  totalAssignments: 3,
  avgCompletion:    69,
  activeStudents:   5,
}
