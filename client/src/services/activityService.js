import api from './api';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const delay = (ms = 100) => new Promise(resolve => setTimeout(resolve, ms));

const getLocalData = (key) => JSON.parse(localStorage.getItem(key)) || {};
const setLocalData = (key, data) => localStorage.setItem(key, JSON.stringify(data));

// Seeding activities database
const seedActivities = () => {
  if (localStorage.getItem('tf_activities')) return;
  
  const initialActivities = {
    'act-1': { id: 'act-1', taskId: 'task-3', text: 'Alex Mercer created this task', type: 'create', createdAt: '3 days ago' },
    'act-2': { id: 'act-2', taskId: 'task-3', text: 'Alex Mercer changed priority to High', type: 'edit', createdAt: '2 days ago' },
    'act-3': { id: 'act-3', taskId: 'task-3', text: 'Alex Mercer assigned Morgan Taylor', type: 'assign', createdAt: '1 day ago' },
    'act-4': { id: 'act-4', taskId: 'task-4', text: 'Jordan Smith created this task', type: 'create', createdAt: '2 days ago' },
    'act-5': { id: 'act-5', taskId: 'task-4', text: 'Jordan Smith moved this task to Review', type: 'move', createdAt: '1 day ago' }
  };

  setLocalData('tf_activities', initialActivities);
};

if (USE_MOCK) {
  seedActivities();
}

export const activityService = {
  getActivityLogs: async (taskId) => {
    if (USE_MOCK) {
      await delay(100);
      const activities = getLocalData('tf_activities');
      const filtered = Object.values(activities).filter(act => act.taskId === taskId);
      // Sort oldest to newest
      filtered.sort((a, b) => a.id.localeCompare(b.id));
      return { data: filtered };
    }
    return api.get(`/activity`, { params: { taskId } });
  },

  getBoardActivityLogs: async (boardId) => {
    if (USE_MOCK) {
      await delay(100);
      const activities = getLocalData('tf_activities');
      return { data: Object.values(activities) };
    }
    return api.get(`/activity`, { params: { boardId } });
  },

  createActivityLog: async (taskId, text, type = 'system') => {
    if (USE_MOCK) {
      await delay(50);
      const activities = getLocalData('tf_activities');
      const newId = `act-${Date.now()}`;
      
      const newLog = {
        id: newId,
        taskId,
        text,
        type,
        createdAt: 'Just now'
      };

      activities[newId] = newLog;
      setLocalData('tf_activities', activities);
      return { data: newLog };
    }
    return api.post('/activity', { taskId, text, type });
  }
};
