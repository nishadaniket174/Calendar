import { Course, TimetableEntry, Task, UserSettings } from '../types';

export const DEFAULT_SETTINGS: UserSettings = {
  studentName: 'Aniket (BTech AI&ML)',
  studyDayStartTime: '08:00',
  studyDayEndTime: '22:00',
  activeStudyDays: [1, 2, 3, 4, 5, 6], // Mon - Sat
  focusSessionMinutes: 45,
  shortBreakMinutes: 10,
  longBreakMinutes: 20,
  longBreakInterval: 3,
  autoBreakEnabled: true,
};

export const SAMPLE_COURSES: Course[] = [
  {
    id: 'course-cs101',
    code: 'CS201',
    name: 'Data Structures & Algorithms',
    color: '#6366F1', // Indigo
    instructor: 'Dr. Ramesh Kumar',
    createdAt: Date.now() - 86400000 * 10,
  },
  {
    id: 'course-ai101',
    code: 'AI102',
    name: 'Intro to Artificial Intelligence',
    color: '#10B981', // Emerald
    instructor: 'Prof. Ananya Sen',
    createdAt: Date.now() - 86400000 * 10,
  },
  {
    id: 'course-math101',
    code: 'MA201',
    name: 'Discrete Mathematics',
    color: '#F59E0B', // Amber
    instructor: 'Dr. S. V. Narayan',
    createdAt: Date.now() - 86400000 * 10,
  },
  {
    id: 'course-phy101',
    code: 'EC101',
    name: 'Digital Logic & Computer Org',
    color: '#EC4899', // Pink
    instructor: 'Prof. Meenakshi',
    createdAt: Date.now() - 86400000 * 10,
  },
  {
    id: 'course-py101',
    code: 'CS199',
    name: 'Python for Machine Learning Lab',
    color: '#06B6D4', // Cyan
    instructor: 'Er. Tarun Patel',
    createdAt: Date.now() - 86400000 * 10,
  },
];

// Helper to get formatted relative ISO dates
function getIsoDate(daysFromNow: number, hours: number, minutes: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
}

export const SAMPLE_TIMETABLE: TimetableEntry[] = [
  // Monday (1)
  {
    id: 'tt-mon-1',
    courseId: 'course-cs101',
    courseName: 'Data Structures & Algorithms',
    dayOfWeek: 1,
    startTime: '09:00',
    endTime: '10:30',
    location: 'Auditorium 2',
    color: '#6366F1',
  },
  {
    id: 'tt-mon-2',
    courseId: 'course-math101',
    courseName: 'Discrete Mathematics',
    dayOfWeek: 1,
    startTime: '11:00',
    endTime: '12:30',
    location: 'Room 304',
    color: '#F59E0B',
  },
  {
    id: 'tt-mon-3',
    courseId: 'course-py101',
    courseName: 'Python for Machine Learning Lab',
    dayOfWeek: 1,
    startTime: '14:00',
    endTime: '16:00',
    location: 'AI Lab 3B',
    color: '#06B6D4',
  },

  // Tuesday (2)
  {
    id: 'tt-tue-1',
    courseId: 'course-ai101',
    courseName: 'Intro to Artificial Intelligence',
    dayOfWeek: 2,
    startTime: '10:00',
    endTime: '11:30',
    location: 'Lecture Hall 1',
    color: '#10B981',
  },
  {
    id: 'tt-tue-2',
    courseId: 'course-phy101',
    courseName: 'Digital Logic & Computer Org',
    dayOfWeek: 2,
    startTime: '13:30',
    endTime: '15:00',
    location: 'Room 208',
    color: '#EC4899',
  },

  // Wednesday (3)
  {
    id: 'tt-wed-1',
    courseId: 'course-cs101',
    courseName: 'Data Structures & Algorithms',
    dayOfWeek: 3,
    startTime: '09:00',
    endTime: '10:30',
    location: 'Auditorium 2',
    color: '#6366F1',
  },
  {
    id: 'tt-wed-2',
    courseId: 'course-math101',
    courseName: 'Discrete Mathematics',
    dayOfWeek: 3,
    startTime: '11:00',
    endTime: '12:30',
    location: 'Room 304',
    color: '#F59E0B',
  },

  // Thursday (4)
  {
    id: 'tt-thu-1',
    courseId: 'course-ai101',
    courseName: 'Intro to Artificial Intelligence',
    dayOfWeek: 4,
    startTime: '10:00',
    endTime: '11:30',
    location: 'Lecture Hall 1',
    color: '#10B981',
  },
  {
    id: 'tt-thu-2',
    courseId: 'course-py101',
    courseName: 'Python for Machine Learning Lab',
    dayOfWeek: 4,
    startTime: '14:00',
    endTime: '16:30',
    location: 'AI Lab 3B',
    color: '#06B6D4',
  },

  // Friday (5)
  {
    id: 'tt-fri-1',
    courseId: 'course-cs101',
    courseName: 'Data Structures & Algorithms',
    dayOfWeek: 5,
    startTime: '09:30',
    endTime: '11:00',
    location: 'Auditorium 2',
    color: '#6366F1',
  },
  {
    id: 'tt-fri-2',
    courseId: 'course-phy101',
    courseName: 'Digital Logic & Computer Org',
    dayOfWeek: 5,
    startTime: '11:30',
    endTime: '13:00',
    location: 'Room 208',
    color: '#EC4899',
  },
];

export const SAMPLE_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Implement Binary Search Trees & AVL Balancer in C++',
    courseName: 'Data Structures & Algorithms',
    courseColor: '#6366F1',
    description: 'Assignment 3: Implement insert, delete, and balance factor rotations. Run stress benchmarks.',
    deadline: getIsoDate(1, 23, 59), // Tomorrow midnight
    estimatedMinutes: 90,
    actualMinutes: 45,
    priority: 'high',
    status: 'in_progress',
    createdAt: Date.now() - 86400000 * 2,
  },
  {
    id: 'task-2',
    title: 'A* Search & Heuristic Admissibility Proofs',
    courseName: 'Intro to Artificial Intelligence',
    courseColor: '#10B981',
    description: 'Solve problem set 2: Prove whether Manhattan distance heuristic dominates Euclidean on grid maze.',
    deadline: getIsoDate(2, 17, 0), // Day after tomorrow 5 PM
    estimatedMinutes: 60,
    actualMinutes: 0,
    priority: 'high',
    status: 'pending',
    createdAt: Date.now() - 86400000 * 1,
  },
  {
    id: 'task-3',
    title: 'Graph Theory & Euler Tours Exercise 4.2',
    courseName: 'Discrete Mathematics',
    courseColor: '#F59E0B',
    description: 'Complete questions 1 through 15 on planar graphs and vertex coloring chromatic numbers.',
    deadline: getIsoDate(3, 12, 0),
    estimatedMinutes: 75,
    actualMinutes: 0,
    priority: 'medium',
    status: 'pending',
    createdAt: Date.now() - 86400000 * 1,
  },
  {
    id: 'task-4',
    title: 'Karnaugh Map Minimization & Multiplexer Design',
    courseName: 'Digital Logic & Computer Org',
    courseColor: '#EC4899',
    description: 'Design an 8-to-1 MUX and verify truth tables using Logisim software.',
    deadline: getIsoDate(4, 18, 0),
    estimatedMinutes: 45,
    actualMinutes: 0,
    priority: 'low',
    status: 'pending',
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'task-5',
    title: 'NumPy Vectorization & Linear Regression Scratch Lab',
    courseName: 'Python for Machine Learning Lab',
    courseColor: '#06B6D4',
    description: 'Implement gradient descent without scikit-learn. Plot cost convergence curve with Matplotlib.',
    deadline: getIsoDate(0, 23, 59), // Due today!
    estimatedMinutes: 60,
    actualMinutes: 60,
    priority: 'high',
    status: 'completed',
    completedAt: Date.now() - 3600000 * 3,
    createdAt: Date.now() - 86400000 * 4,
  },
];
