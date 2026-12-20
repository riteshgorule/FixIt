import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { TOKEN_STORAGE_KEY, getErrorMessage } from '../services/api';
import {
  fetchCurrentUser,
  fetchStaffUsers,
  loginRequest,
  registerRequest,
} from '../services/authService';
import {
  addMaintenanceComment,
  assignMaintenanceRequest,
  createMaintenanceRequest,
  fetchRequestById,
  fetchRequests,
  saveMaintenanceResolution,
  updateMaintenanceStatus,
} from '../services/requestService';

const FixItContext = createContext(null);

export function FixItProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
  );
  const [requests, setRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [staffMembers, setStaffMembers] = useState([]);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setCurrentUser(null);
    setRequests([]);
    setStaffMembers([]);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => clearSession();
    window.addEventListener('fixit:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('fixit:unauthorized', handleUnauthorized);
  }, [clearSession]);

  const loadRequests = useCallback(async (params = {}) => {
    setRequestsLoading(true);
    try {
      const list = await fetchRequests(params);
      setRequests(list);
      return list;
    } finally {
      setRequestsLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return;

    let active = true;
    (async () => {
      try {
        const user = await fetchCurrentUser();
        if (!active) return;
        setCurrentUser(user);
        const tasks = [loadRequests()];
        if (user?.role === 'staff') {
          tasks.push(
            fetchStaffUsers()
              .then((users) => {
                if (active) setStaffMembers(users);
              })
              .catch(() => {
                if (active) setStaffMembers([]);
              })
          );
        }
        await Promise.all(tasks);
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setAuthLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [clearSession, loadRequests]);

  const login = async ({ email, password }) => {
    try {
      const { token, user } = await loginRequest({ email, password });
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      setCurrentUser(user);
      await loadRequests();
      if (user?.role === 'staff') {
        fetchStaffUsers().then(setStaffMembers).catch(() => setStaffMembers([]));
      } else {
        setStaffMembers([]);
      }
      return { ok: true, user };
    } catch (error) {
      return { ok: false, error: getErrorMessage(error, 'Invalid email or password') };
    }
  };

  const register = async ({ name, email, password, role, department }) => {
    try {
      const { token, user } = await registerRequest({
        name,
        email,
        password,
        role,
        department,
      });
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      setCurrentUser(user);
      await loadRequests();
      if (user?.role === 'staff') {
        fetchStaffUsers().then(setStaffMembers).catch(() => setStaffMembers([]));
      } else {
        setStaffMembers([]);
      }
      return { ok: true, user };
    } catch (error) {
      return { ok: false, error: getErrorMessage(error, 'Registration failed') };
    }
  };

  const logout = () => {
    clearSession();
  };

  const upsertRequestInState = useCallback((updated) => {
    setRequests((prev) => {
      const exists = prev.some((r) => r._id === updated._id);
      if (!exists) return [updated, ...prev];
      return prev.map((r) => (r._id === updated._id ? updated : r));
    });
  }, []);

  const submitRequest = async (payload) => {
    const created = await createMaintenanceRequest(payload);
    setRequests((prev) => [created, ...prev]);
    return created;
  };

  const getRequestDetails = useCallback(
    async (id) => {
      const detail = await fetchRequestById(id);
      upsertRequestInState(detail);
      return detail;
    },
    [upsertRequestInState]
  );

  const assignRequest = async (requestId, staffId) => {
    const updated = await assignMaintenanceRequest(requestId, staffId);
    upsertRequestInState(updated);
    return updated;
  };

  const updateStatus = async (requestId, newStatus, note = '') => {
    const updated = await updateMaintenanceStatus(requestId, newStatus, note);
    upsertRequestInState(updated);
    return updated;
  };

  const addComment = async (requestId, commentText) => {
    const updated = await addMaintenanceComment(requestId, commentText);
    upsertRequestInState(updated);
    return updated;
  };

  const saveResolutionNotes = async (requestId, notes) => {
    const updated = await saveMaintenanceResolution(requestId, notes);
    upsertRequestInState(updated);
    return updated;
  };

  return (
    <FixItContext.Provider
      value={{
        currentUser,
        authLoading,
        requests,
        requestsLoading,
        staffMembers,
        login,
        register,
        logout,
        loadRequests,
        submitRequest,
        getRequestDetails,
        assignRequest,
        updateStatus,
        addComment,
        saveResolutionNotes,
      }}
    >
      {children}
    </FixItContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFixIt() {
  const ctx = useContext(FixItContext);
  if (!ctx) throw new Error('useFixIt must be used inside FixItProvider');
  return ctx;
}
