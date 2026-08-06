import api from './api';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// Helper to simulate latency
const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

const getLocalData = (key) => JSON.parse(localStorage.getItem(key)) || {};
const setLocalData = (key, data) => localStorage.setItem(key, JSON.stringify(data));

export const taskService = {
  // ==================== TASKS ====================
  getTasks: async (filters = {}) => {
    if (USE_MOCK) {
      await delay(200);
      const tasks = getLocalData('tf_tasks');
      let tasksList = Object.values(tasks);
      
      // Apply filters if needed
      if (filters.boardId) {
        // Find tasks in this board by checking the lists of this board
        const boards = getLocalData('tf_boards');
        const lists = getLocalData('tf_lists');
        const board = boards.find(b => b.id === filters.boardId);
        if (board) {
          const boardTaskIds = [];
          board.lists.forEach(lId => {
            if (lists[lId]) {
              boardTaskIds.push(...lists[lId].tasks);
            }
          });
          tasksList = tasksList.filter(t => boardTaskIds.includes(t.id));
        }
      }
      return { data: tasksList };
    }
    return api.get('/tasks', { params: filters });
  },

  getTaskById: async (id) => {
    if (USE_MOCK) {
      await delay(200);
      const tasks = getLocalData('tf_tasks');
      const task = tasks[id];
      if (!task) throw new Error('Task not found');
      return { data: task };
    }
    return api.get(`/tasks/${id}`);
  },

  createTask: async (taskData) => {
    // taskData: { boardId, listId, title, description, priority, dueDate, assigneeName, labels }
    if (USE_MOCK) {
      await delay(400);
      const tasks = getLocalData('tf_tasks');
      const lists = getLocalData('tf_lists');

      const newId = `task-${Date.now()}`;
      
      const newTask = {
        id: newId,
        title: taskData.title,
        description: taskData.description || '',
        priority: taskData.priority || 'Medium',
        dueDate: taskData.dueDate || 'No due date',
        labels: taskData.labels || [],
        assigneeName: taskData.assigneeName || 'Unassigned',
        assigneeAvatar: taskData.assigneeName 
          ? `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(taskData.assigneeName)}` 
          : 'https://api.dicebear.com/7.x/adventurer/svg?seed=Unassigned',
        status: taskData.status || 'To Do',
        listId: taskData.listId
      };

      // Add to tasks DB
      tasks[newId] = newTask;
      setLocalData('tf_tasks', tasks);

      // Append to lists DB
      if (lists[taskData.listId]) {
        lists[taskData.listId].tasks = [...lists[taskData.listId].tasks, newId];
        setLocalData('tf_lists', lists);
      }

      return { data: newTask };
    }
    return api.post('/tasks', taskData);
  },

  updateTask: async (id, taskData) => {
    if (USE_MOCK) {
      await delay(300);
      const tasks = getLocalData('tf_tasks');
      const lists = getLocalData('tf_lists');
      
      const oldTask = tasks[id];
      if (!oldTask) throw new Error('Task not found');

      const updatedTask = {
        ...oldTask,
        ...taskData,
        assigneeAvatar: taskData.assigneeName 
          ? `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(taskData.assigneeName)}` 
          : oldTask.assigneeAvatar
      };

      // Check if task status/list changed via editing modal
      if (taskData.listId && taskData.listId !== oldTask.listId) {
        // Remove from old list
        if (lists[oldTask.listId]) {
          lists[oldTask.listId].tasks = lists[oldTask.listId].tasks.filter(tId => tId !== id);
        }
        // Append to new list
        if (lists[taskData.listId]) {
          lists[taskData.listId].tasks = [...lists[taskData.listId].tasks, id];
        }
        setLocalData('tf_lists', lists);
      }

      tasks[id] = updatedTask;
      setLocalData('tf_tasks', tasks);
      return { data: updatedTask };
    }
    return api.put(`/tasks/${id}`, taskData);
  },

  deleteTask: async (id) => {
    if (USE_MOCK) {
      await delay(300);
      const tasks = getLocalData('tf_tasks');
      const lists = getLocalData('tf_lists');

      const task = tasks[id];
      if (task) {
        // Filter out from lists
        if (lists[task.listId]) {
          lists[task.listId].tasks = lists[task.listId].tasks.filter(tId => tId !== id);
          setLocalData('tf_lists', lists);
        }
        
        // Remove from tasks DB
        delete tasks[id];
        setLocalData('tf_tasks', tasks);
      }

      return { data: { success: true } };
    }
    return api.delete(`/tasks/${id}`);
  },

  // Patching task status (drag & drop triggers this)
  patchTaskStatus: async (id, patchData) => {
    // patchData: { listId, status }
    if (USE_MOCK) {
      await delay(100);
      const tasks = getLocalData('tf_tasks');
      const lists = getLocalData('tf_lists');

      const task = tasks[id];
      if (!task) throw new Error('Task not found');

      const oldListId = task.listId;
      const newListId = patchData.listId;

      // Update task fields
      task.listId = newListId;
      task.status = patchData.status;
      tasks[id] = task;
      setLocalData('tf_tasks', tasks);

      // Shift list IDs
      if (oldListId !== newListId) {
        // Pull from source list
        if (lists[oldListId]) {
          lists[oldListId].tasks = lists[oldListId].tasks.filter(tId => tId !== id);
        }
        // Push into destination list
        if (lists[newListId]) {
          // If custom index is passed, we insert it at that index, otherwise append
          if (patchData.index !== undefined) {
            const listTasks = [...lists[newListId].tasks];
            listTasks.splice(patchData.index, 0, id);
            lists[newListId].tasks = listTasks;
          } else {
            lists[newListId].tasks = [...lists[newListId].tasks, id];
          }
        }
        setLocalData('tf_lists', lists);
      } else if (patchData.index !== undefined) {
        // Reordering in the SAME list
        if (lists[oldListId]) {
          const listTasks = lists[oldListId].tasks.filter(tId => tId !== id);
          listTasks.splice(patchData.index, 0, id);
          lists[oldListId].tasks = listTasks;
          setLocalData('tf_lists', lists);
        }
      }

      return { data: task };
    }
    return api.patch(`/tasks/${id}/status`, patchData);
  },

  uploadAttachment: async (id, file) => {
    if (USE_MOCK) {
      await delay(500);
      const tasks = getLocalData('tf_tasks');
      const task = tasks[id];
      if (!task) throw new Error('Task not found');
      
      const newAttachment = {
        id: `attach-${Date.now()}`,
        fileName: file.name,
        fileType: file.name.split('.').pop().toUpperCase(),
        fileSize: `${Math.round(file.size / 1024)} KB`,
        uploadDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        url: '#'
      };
      
      const updatedAttachments = [...(task.attachments || []), newAttachment];
      const updatedTask = { ...task, attachments: updatedAttachments };
      tasks[id] = updatedTask;
      setLocalData('tf_tasks', tasks);
      return { data: updatedTask };
    }

    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/tasks/${id}/attachments`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }
};
