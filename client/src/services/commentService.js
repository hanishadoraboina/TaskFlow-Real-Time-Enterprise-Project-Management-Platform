import api from './api';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const delay = (ms = 200) => new Promise(resolve => setTimeout(resolve, ms));

const getLocalData = (key) => JSON.parse(localStorage.getItem(key)) || {};
const setLocalData = (key, data) => localStorage.setItem(key, JSON.stringify(data));

// Seeding comments database if empty
const seedComments = () => {
  if (localStorage.getItem('tf_comments')) return;
  const initialComments = {
    'comment-1': {
      id: 'comment-1',
      taskId: 'task-3',
      userName: 'Jordan Smith',
      userAvatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Jordan',
      text: 'Drafting endpoints for auth routes. Let me know if we need a refresh token API.',
      createdAt: '2 hours ago'
    },
    'comment-2': {
      id: 'comment-2',
      taskId: 'task-4',
      userName: 'Alex Mercer',
      userAvatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Alex',
      text: 'Visual QA looks good, but header menus need slight padding adjustment on smaller widths.',
      createdAt: '1 day ago'
    }
  };
  setLocalData('tf_comments', initialComments);
};

if (USE_MOCK) {
  seedComments();
}

export const commentService = {
  getComments: async (taskId) => {
    if (USE_MOCK) {
      await delay(150);
      const comments = getLocalData('tf_comments');
      // Filter by taskId
      const filtered = Object.values(comments).filter(c => c.taskId === taskId);
      // Sort oldest to newest
      filtered.sort((a, b) => a.id.localeCompare(b.id));
      return { data: filtered };
    }
    return api.get(`/comments`, { params: { taskId } });
  },

  createComment: async (commentData) => {
    // commentData: { taskId, userName, userAvatar, text }
    if (USE_MOCK) {
      await delay(200);
      const comments = getLocalData('tf_comments');
      const newId = `comment-${Date.now()}`;
      
      const newComment = {
        id: newId,
        taskId: commentData.taskId,
        userName: commentData.userName,
        userAvatar: commentData.userAvatar,
        text: commentData.text,
        createdAt: 'Just now'
      };

      comments[newId] = newComment;
      setLocalData('tf_comments', comments);
      return { data: newComment };
    }
    return api.post('/comments', commentData);
  },

  updateComment: async (id, text) => {
    if (USE_MOCK) {
      await delay(200);
      const comments = getLocalData('tf_comments');
      if (!comments[id]) throw new Error('Comment not found');

      comments[id] = {
        ...comments[id],
        text,
        createdAt: 'Edited just now'
      };

      setLocalData('tf_comments', comments);
      return { data: comments[id] };
    }
    return api.put(`/comments/${id}`, { text });
  },

  deleteComment: async (id) => {
    if (USE_MOCK) {
      await delay(200);
      const comments = getLocalData('tf_comments');
      if (comments[id]) {
        delete comments[id];
        setLocalData('tf_comments', comments);
      }
      return { data: { success: true } };
    }
    return api.delete(`/comments/${id}`);
  }
};
