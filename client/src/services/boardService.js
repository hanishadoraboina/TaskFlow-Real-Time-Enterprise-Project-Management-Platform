import api from './api';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// Helper to simulate API network latency
const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

// Helper to seed initial mock database in localStorage
const seedMockDatabase = () => {
  const seeded = localStorage.getItem('taskflow_db_seeded');
  if (seeded === 'true') return;

  const initialBoards = [
    {
      id: 'board-1',
      name: 'Product Launch Roadmap',
      description: 'Sprints, tasks, and assets for coordinating our Q3 product release timeline.',
      bgColor: 'bg-blue-600',
      visibility: 'Team',
      updatedAt: '2 hours ago',
      lists: ['list-1-todo', 'list-1-doing', 'list-1-review', 'list-1-done']
    },
    {
      id: 'board-2',
      name: 'Marketing Campaign',
      description: 'Social posts, ad sets, emails, and collateral for launching brand expansion.',
      bgColor: 'bg-indigo-600',
      visibility: 'Team',
      updatedAt: '1 day ago',
      lists: ['list-2-todo', 'list-2-doing', 'list-2-review', 'list-2-done']
    },
    {
      id: 'board-3',
      name: 'Personal Dashboard',
      description: 'Individual reminders, career goals, learning tracking, and weekly schedules.',
      bgColor: 'bg-slate-800',
      visibility: 'Private',
      updatedAt: '3 days ago',
      lists: ['list-3-todo', 'list-3-doing', 'list-3-review', 'list-3-done']
    }
  ];

  const initialLists = {
    // Board 1 Lists
    'list-1-todo': { id: 'list-1-todo', boardId: 'board-1', title: 'To Do', order: 0, tasks: ['task-1', 'task-2'] },
    'list-1-doing': { id: 'list-1-doing', boardId: 'board-1', title: 'In Progress', order: 1, tasks: ['task-3'] },
    'list-1-review': { id: 'list-1-review', boardId: 'board-1', title: 'Review', order: 2, tasks: ['task-4'] },
    'list-1-done': { id: 'list-1-done', boardId: 'board-1', title: 'Done', order: 3, tasks: ['task-5'] },
    // Board 2 Lists
    'list-2-todo': { id: 'list-2-todo', boardId: 'board-2', title: 'To Do', order: 0, tasks: [] },
    'list-2-doing': { id: 'list-2-doing', boardId: 'board-2', title: 'In Progress', order: 1, tasks: [] },
    'list-2-review': { id: 'list-2-review', boardId: 'board-2', title: 'Review', order: 2, tasks: [] },
    'list-2-done': { id: 'list-2-done', boardId: 'board-2', title: 'Done', order: 3, tasks: [] },
    // Board 3 Lists
    'list-3-todo': { id: 'list-3-todo', boardId: 'board-3', title: 'To Do', order: 0, tasks: [] },
    'list-3-doing': { id: 'list-3-doing', boardId: 'board-3', title: 'In Progress', order: 1, tasks: [] },
    'list-3-review': { id: 'list-3-review', boardId: 'board-3', title: 'Review', order: 2, tasks: [] },
    'list-3-done': { id: 'list-3-done', boardId: 'board-3', title: 'Done', order: 3, tasks: [] }
  };

  const initialTasks = {
    'task-1': {
      id: 'task-1',
      title: 'Write user documentation and guides',
      priority: 'Low',
      dueDate: 'July 24, 2026',
      labels: ['Docs', 'Writing'],
      assigneeAvatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Alex'
    },
    'task-2': {
      id: 'task-2',
      title: 'Design new branding logos & icons',
      priority: 'High',
      dueDate: 'July 20, 2026',
      labels: ['Design', 'Branding'],
      assigneeAvatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Jordan'
    },
    'task-3': {
      id: 'task-3',
      title: 'Develop authentication API service',
      priority: 'High',
      dueDate: 'July 22, 2026',
      labels: ['Backend', 'Security'],
      assigneeAvatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Morgan'
    },
    'task-4': {
      id: 'task-4',
      title: 'Run visual QA test sweeps on landing page',
      priority: 'Medium',
      dueDate: 'July 19, 2026',
      labels: ['QA', 'Frontend'],
      assigneeAvatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Taylor'
    },
    'task-5': {
      id: 'task-5',
      title: 'Initialize git workspace and structure',
      priority: 'Low',
      dueDate: 'July 17, 2026',
      labels: ['Frontend', 'Repo'],
      assigneeAvatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Alex'
    }
  };

  localStorage.setItem('tf_boards', JSON.stringify(initialBoards));
  localStorage.setItem('tf_lists', JSON.stringify(initialLists));
  localStorage.setItem('tf_tasks', JSON.stringify(initialTasks));
  localStorage.setItem('taskflow_db_seeded', 'true');
};

// Seed db if using mock
if (USE_MOCK) {
  seedMockDatabase();
}

// Local mock database helpers
const getLocalData = (key) => JSON.parse(localStorage.getItem(key)) || {};
const setLocalData = (key, data) => localStorage.setItem(key, JSON.stringify(data));

export const boardService = {
  // ==================== BOARDS ====================
  getBoards: async () => {
    if (USE_MOCK) {
      await delay(300);
      const boards = getLocalData('tf_boards');
      const lists = getLocalData('tf_lists');
      const tasks = getLocalData('tf_tasks');
      
      // Calculate summary stats dynamically for dashboard display
      return {
        data: boards.map(board => {
          let tasksCount = 0;
          let doneTasksCount = 0;
          
          board.lists.forEach(listId => {
            const listObj = lists[listId];
            if (listObj) {
              tasksCount += listObj.tasks.length;
              if (listObj.title.toLowerCase() === 'done') {
                doneTasksCount += listObj.tasks.length;
              }
            }
          });

          const progress = tasksCount > 0 ? Math.round((doneTasksCount / tasksCount) * 100) : 0;

          return {
            ...board,
            listsCount: board.lists.length,
            tasksCount,
            progress
          };
        })
      };
    }
    return api.get('/boards');
  },

  getBoardsByWorkspace: async (workspaceId) => {
    if (USE_MOCK) {
      await delay(200);
      const boards = getLocalData('tf_boards');
      return {
        data: boards
          .filter(b => b.workspace_id === workspaceId || String(b.workspace_id) === String(workspaceId))
          .map(board => {
            const lists = getLocalData('tf_lists');
            let tasksCount = 0;
            let doneTasksCount = 0;
            board.lists.forEach(listId => {
              const listObj = lists[listId];
              if (listObj) {
                tasksCount += listObj.tasks.length;
                if (listObj.title.toLowerCase() === 'done') {
                  doneTasksCount += listObj.tasks.length;
                }
              }
            });
            const progress = tasksCount > 0 ? Math.round((doneTasksCount / tasksCount) * 100) : 0;
            return {
              ...board,
              listsCount: board.lists.length,
              tasksCount,
              progress
            };
          })
      };
    }
    return api.get('/boards', { params: { workspace_id: workspaceId } });
  },

  getBoardById: async (id) => {
    if (USE_MOCK) {
      await delay(300);
      const boards = getLocalData('tf_boards');
      const board = boards.find(b => b.id === id || String(b.id) === String(id));
      if (!board) throw new Error('Board not found');
      return { data: board };
    }
    return api.get(`/boards/${id}`);
  },

  createBoard: async (boardData) => {
    if (USE_MOCK) {
      await delay(400);
      const boards = getLocalData('tf_boards');
      const lists = getLocalData('tf_lists');

      const newId = `board-${Date.now()}`;
      
      // Setup the 4 standard Kanban columns for the new board
      const defaultListIds = [
        `list-${newId}-todo`,
        `list-${newId}-progress`,
        `list-${newId}-review`,
        `list-${newId}-done`
      ];

      const defaultLists = {
        [defaultListIds[0]]: { id: defaultListIds[0], boardId: newId, title: 'To Do', order: 0, tasks: [] },
        [defaultListIds[1]]: { id: defaultListIds[1], boardId: newId, title: 'In Progress', order: 1, tasks: [] },
        [defaultListIds[2]]: { id: defaultListIds[2], boardId: newId, title: 'Review', order: 2, tasks: [] },
        [defaultListIds[3]]: { id: defaultListIds[3], boardId: newId, title: 'Done', order: 3, tasks: [] }
      };

      const updatedLists = { ...lists, ...defaultLists };
      setLocalData('tf_lists', updatedLists);

      const newBoard = {
        id: newId,
        name: boardData.name,
        description: boardData.description || '',
        bgColor: boardData.bgColor || 'bg-blue-600',
        visibility: boardData.visibility || 'Private',
        workspace_id: boardData.workspace_id || boardData.workspace || 'workspace-1',
        updatedAt: 'Just now',
        lists: defaultListIds
      };

      const updatedBoards = [newBoard, ...boards];
      setLocalData('tf_boards', updatedBoards);

      return { data: newBoard };
    }
    return api.post('/boards', {
      workspace_id: boardData.workspace_id || boardData.workspace,
      name: boardData.name,
      title: boardData.name,
      description: boardData.description,
      bgColor: boardData.bgColor,
      background_color: boardData.bgColor,
      visibility: boardData.visibility
    });
  },

  updateBoard: async (id, boardData) => {
    if (USE_MOCK) {
      await delay(300);
      const boards = getLocalData('tf_boards');
      let updatedBoard = null;

      const updatedBoards = boards.map(b => {
        if (b.id === id) {
          updatedBoard = {
            ...b,
            name: boardData.name || b.name,
            description: boardData.description !== undefined ? boardData.description : b.description,
            bgColor: boardData.bgColor || b.bgColor,
            visibility: boardData.visibility || b.visibility,
            updatedAt: 'Just now'
          };
          return updatedBoard;
        }
        return b;
      });

      setLocalData('tf_boards', updatedBoards);
      return { data: updatedBoard };
    }
    return api.put(`/boards/${id}`, boardData);
  },

  deleteBoard: async (id) => {
    if (USE_MOCK) {
      await delay(400);
      const boards = getLocalData('tf_boards');
      const lists = getLocalData('tf_lists');

      const board = boards.find(b => b.id === id);
      if (board) {
        // Remove columns connected to this board
        const updatedLists = { ...lists };
        board.lists.forEach(listId => {
          delete updatedLists[listId];
        });
        setLocalData('tf_lists', updatedLists);
      }

      const updatedBoards = boards.filter(b => b.id !== id);
      setLocalData('tf_boards', updatedBoards);
      return { data: { success: true } };
    }
    return api.delete(`/boards/${id}`);
  },

  // ==================== LISTS ====================
  getListsByBoardId: async (boardId) => {
    if (USE_MOCK) {
      await delay(200);
      const boards = getLocalData('tf_boards');
      const lists = getLocalData('tf_lists');
      const tasks = getLocalData('tf_tasks');

      const board = boards.find(b => b.id === boardId);
      if (!board) throw new Error('Board not found');

      // Hydrate list details with actual full task objects
      const hydratedLists = board.lists
        .map(listId => lists[listId])
        .filter(Boolean)
        .map(list => ({
          ...list,
          tasksData: list.tasks.map(taskId => tasks[taskId]).filter(Boolean)
        }));

      return { data: hydratedLists };
    }
    return api.get(`/boards/${boardId}/lists`);
  },

  createList: async (listData) => {
    // listData: { boardId, title }
    if (USE_MOCK) {
      await delay(300);
      const boards = getLocalData('tf_boards');
      const lists = getLocalData('tf_lists');

      const newId = `list-${Date.now()}`;
      const newList = {
        id: newId,
        boardId: listData.boardId,
        title: listData.title,
        order: Object.keys(lists).length,
        tasks: []
      };

      // Add to lists database
      lists[newId] = newList;
      setLocalData('tf_lists', lists);

      // Append list ID to board
      const updatedBoards = boards.map(b => {
        if (b.id === listData.boardId) {
          return {
            ...b,
            lists: [...b.lists, newId],
            updatedAt: 'Just now'
          };
        }
        return b;
      });
      setLocalData('tf_boards', updatedBoards);

      return { data: newList };
    }
    return api.post('/lists', listData);
  },

  updateList: async (id, listData) => {
    // listData: { title }
    if (USE_MOCK) {
      await delay(200);
      const lists = getLocalData('tf_lists');
      if (!lists[id]) throw new Error('List not found');

      lists[id] = {
        ...lists[id],
        title: listData.title
      };

      setLocalData('tf_lists', lists);
      return { data: lists[id] };
    }
    return api.put(`/lists/${id}`, listData);
  },

  deleteList: async (id) => {
    if (USE_MOCK) {
      await delay(300);
      const boards = getLocalData('tf_boards');
      const lists = getLocalData('tf_lists');

      const listObj = lists[id];
      if (!listObj) throw new Error('List not found');

      const boardId = listObj.boardId;

      // Delete from lists database
      delete lists[id];
      setLocalData('tf_lists', lists);

      // Delete reference from board
      const updatedBoards = boards.map(b => {
        if (b.id === boardId) {
          return {
            ...b,
            lists: b.lists.filter(lId => lId !== id),
            updatedAt: 'Just now'
          };
        }
        return b;
      });
      setLocalData('tf_boards', updatedBoards);

      return { data: { success: true } };
    }
    return api.delete(`/lists/${id}`);
  },

  getBoardMembers: async (boardId) => {
    if (USE_MOCK) {
      await delay(100);
      return { data: [
        { id: 1, userId: 1, userName: 'Hanisha', userEmail: 'hanishadoraboina@gmail.com', userAvatar: '', role: 'Owner' },
        { id: 2, userId: 2, userName: 'Jordan Smith', userEmail: 'jordan@taskflow.com', userAvatar: '', role: 'Editor' }
      ] };
    }
    return api.get(`/boards/${boardId}/members`);
  },

  inviteBoardMember: async (boardId, email, role) => {
    if (USE_MOCK) {
      await delay(100);
      return { data: { id: Date.now(), boardId, userName: 'Invited User', userEmail: email, role } };
    }
    return api.post(`/boards/${boardId}/members`, { email, role });
  },

  updateMemberRole: async (boardId, userId, role) => {
    if (USE_MOCK) {
      await delay(100);
      return { data: { success: true } };
    }
    return api.put(`/boards/${boardId}/members/${userId}`, { role });
  },

  removeBoardMember: async (boardId, userId) => {
    if (USE_MOCK) {
      await delay(100);
      return { data: { success: true } };
    }
    return api.delete(`/boards/${boardId}/members/${userId}`);
  }
};
