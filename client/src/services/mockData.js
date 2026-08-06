// TaskFlow Mock Data for Frontend Demo

export const features = [
  {
    id: 'project-boards',
    title: 'Project Boards',
    description: 'Create customized Kanban boards for projects. Drag-and-drop tasks, set swimlanes, and structure workflows to match your team\'s style.',
    iconName: 'LayoutGrid',
    color: 'from-blue-500 to-indigo-500'
  },
  {
    id: 'task-management',
    title: 'Task Management',
    description: 'Add detailed tasks with descriptions, checklists, subtasks, tags, attachments, and clear due dates. Keep all requirements centralized.',
    iconName: 'CheckSquare',
    color: 'from-cyan-500 to-blue-500'
  },
  {
    id: 'team-collaboration',
    title: 'Team Collaboration',
    description: 'Assign tasks to team members, leave comments, tag colleagues with @mentions, and keep project communication aligned in real-time.',
    iconName: 'Users',
    color: 'from-blue-600 to-sky-500'
  },
  {
    id: 'progress-tracking',
    title: 'Progress Tracking',
    description: 'Monitor progress with intuitive dashboards, burn-down charts, activity logs, and deadline indicators to hit targets consistently.',
    iconName: 'TrendingUp',
    color: 'from-indigo-600 to-blue-500'
  }
];

export const initialUser = {
  name: 'Alex Mercer',
  email: 'alex.mercer@taskflow.io',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop&crop=faces&q=80',
  role: 'Senior Product Manager',
  joinedDate: 'October 2025'
};
