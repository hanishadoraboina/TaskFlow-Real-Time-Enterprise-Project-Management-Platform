import api from './api';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

// Helper to seed initial mock workspaces in localStorage
const seedMockWorkspaces = () => {
  const seeded = localStorage.getItem('taskflow_workspaces_seeded');
  if (seeded === 'true') return;

  const initialWorkspaces = [
    {
      id: 'workspace-1',
      name: 'Personal Workspace',
      description: 'Personal projects, reminders, and daily habits tracking.',
      owner_id: 1,
      created_at: new Date().toISOString()
    },
    {
      id: 'workspace-2',
      name: 'College Workspace',
      description: 'Academic assignments, study groups, and lecture notes.',
      owner_id: 1,
      created_at: new Date().toISOString()
    },
    {
      id: 'workspace-3',
      name: 'Internship Workspace',
      description: 'Project deliverables, meeting schedules, and team coordination.',
      owner_id: 1,
      created_at: new Date().toISOString()
    }
  ];

  localStorage.setItem('tf_workspaces', JSON.stringify(initialWorkspaces));
  
  // Update mock boards to associate them with the initial workspaces
  const boards = JSON.parse(localStorage.getItem('tf_boards')) || [];
  if (boards.length > 0) {
    boards[0].workspace_id = 'workspace-3'; // Internship
    boards[1].workspace_id = 'workspace-3'; // Internship
    boards[2].workspace_id = 'workspace-1'; // Personal
    localStorage.setItem('tf_boards', JSON.stringify(boards));
  }

  localStorage.setItem('taskflow_workspaces_seeded', 'true');
};

if (USE_MOCK) {
  seedMockWorkspaces();
}

const getLocalWorkspaces = () => JSON.parse(localStorage.getItem('tf_workspaces')) || [];
const setLocalWorkspaces = (data) => localStorage.setItem('tf_workspaces', JSON.stringify(data));

export const workspaceService = {
  getWorkspaces: async () => {
    if (USE_MOCK) {
      await delay(300);
      return { data: { success: true, data: getLocalWorkspaces() } };
    }
    return api.get('/workspaces/');
  },

  getWorkspaceById: async (id) => {
    if (USE_MOCK) {
      await delay(200);
      const workspaces = getLocalWorkspaces();
      const ws = workspaces.find((w) => w.id === id || String(w.id) === String(id));
      if (!ws) throw new Error('Workspace not found');
      return { data: { success: true, data: ws } };
    }
    return api.get(`/workspaces/${id}/`);
  },

  createWorkspace: async (wsData) => {
    if (USE_MOCK) {
      await delay(400);
      const workspaces = getLocalWorkspaces();
      
      // Validation: Name is required and unique per owner
      const name = (wsData.name || '').trim();
      if (!name) {
        const err = new Error('Workspace name is required.');
        err.response = { data: { success: false, message: 'Workspace name is required.' } };
        throw err;
      }
      
      const exists = workspaces.some(w => w.name.toLowerCase() === name.toLowerCase());
      if (exists) {
        const err = new Error('You already have a workspace with this name.');
        err.response = { data: { success: false, message: 'You already have a workspace with this name.' } };
        throw err;
      }

      const newWorkspace = {
        id: `workspace-${Date.now()}`,
        name,
        description: wsData.description || '',
        owner_id: 1,
        created_at: new Date().toISOString()
      };

      setLocalWorkspaces([newWorkspace, ...workspaces]);
      return { data: { success: true, data: newWorkspace } };
    }
    return api.post('/workspaces/', wsData);
  },

  updateWorkspace: async (id, wsData) => {
    if (USE_MOCK) {
      await delay(300);
      const workspaces = getLocalWorkspaces();
      let updatedWs = null;

      const name = (wsData.name || '').trim();
      if (!name) {
        const err = new Error('Workspace name is required.');
        err.response = { data: { success: false, message: 'Workspace name is required.' } };
        throw err;
      }

      const exists = workspaces.some(w => w.name.toLowerCase() === name.toLowerCase() && String(w.id) !== String(id));
      if (exists) {
        const err = new Error('You already have another workspace with this name.');
        err.response = { data: { success: false, message: 'You already have another workspace with this name.' } };
        throw err;
      }

      const updated = workspaces.map((w) => {
        if (w.id === id || String(w.id) === String(id)) {
          updatedWs = {
            ...w,
            name: wsData.name,
            description: wsData.description !== undefined ? wsData.description : w.description,
            updated_at: new Date().toISOString()
          };
          return updatedWs;
        }
        return w;
      });

      if (!updatedWs) throw new Error('Workspace not found');
      setLocalWorkspaces(updated);
      return { data: { success: true, data: updatedWs } };
    }
    return api.put(`/workspaces/${id}/`, wsData);
  },

  deleteWorkspace: async (id) => {
    if (USE_MOCK) {
      await delay(400);
      const workspaces = getLocalWorkspaces();
      const updated = workspaces.filter((w) => w.id !== id && String(w.id) !== String(id));
      setLocalWorkspaces(updated);

      // Clean up boards associated with this workspace
      const boards = JSON.parse(localStorage.getItem('tf_boards')) || [];
      const remainingBoards = boards.filter(b => b.workspace_id !== id && String(b.workspace_id) !== String(id));
      localStorage.setItem('tf_boards', JSON.stringify(remainingBoards));

      return { data: { success: true } };
    }
    return api.delete(`/workspaces/${id}/`);
  }
};
