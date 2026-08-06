import api from './api';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const delay = (ms = 100) => new Promise(resolve => setTimeout(resolve, ms));

const getLocalData = (key) => JSON.parse(localStorage.getItem(key)) || {};
const setLocalData = (key, data) => localStorage.setItem(key, JSON.stringify(data));

// Seeding notifications database
const seedNotifications = () => {
  if (localStorage.getItem('tf_notifications')) return;

  const initialNotifications = [
    { id: 'notif-1', title: 'Task Assigned', message: 'Alex Mercer assigned you to "Develop authentication API service"', type: 'assign', isRead: false, createdAt: '2 hours ago' },
    { id: 'notif-2', title: 'Comment Added', message: 'Jordan Smith commented on "Run visual QA test sweeps on landing page"', type: 'comment', isRead: false, createdAt: '1 day ago' },
    { id: 'notif-3', title: 'Due Tomorrow', message: 'Task "Design new branding logos & icons" is due tomorrow', type: 'due', isRead: true, createdAt: '2 days ago' }
  ];

  setLocalData('tf_notifications', initialNotifications);
};

if (USE_MOCK) {
  seedNotifications();
}

export const notificationService = {
  getNotifications: async () => {
    if (USE_MOCK) {
      await delay(100);
      const notifications = getLocalData('tf_notifications');
      return { data: notifications };
    }
    return api.get('/notifications');
  },

  markAsRead: async (id) => {
    if (USE_MOCK) {
      await delay(50);
      const notifications = getLocalData('tf_notifications');
      const updated = notifications.map(notif => {
        if (notif.id === id) {
          return { ...notif, isRead: true };
        }
        return notif;
      });
      setLocalData('tf_notifications', updated);
      return { data: { success: true } };
    }
    return api.patch(`/notifications/read`, { id });
  },

  markAllAsRead: async () => {
    if (USE_MOCK) {
      await delay(50);
      const notifications = getLocalData('tf_notifications');
      const updated = notifications.map(notif => ({ ...notif, isRead: true }));
      setLocalData('tf_notifications', updated);
      return { data: { success: true } };
    }
    return api.patch('/notifications/read/all');
  },

  createNotification: async (title, message, type = 'system') => {
    if (USE_MOCK) {
      await delay(50);
      const notifications = getLocalData('tf_notifications');
      const newId = `notif-${Date.now()}`;
      
      const newNotif = {
        id: newId,
        title,
        message,
        type,
        isRead: false,
        createdAt: 'Just now'
      };

      const updated = [newNotif, ...notifications];
      setLocalData('tf_notifications', updated);
      return { data: newNotif };
    }
    return api.post('/notifications', { title, message, type });
  }
};
