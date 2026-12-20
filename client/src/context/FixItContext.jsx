import { createContext, useContext, useEffect, useState } from 'react';
import { DEMO_USERS, INITIAL_REQUESTS, STAFF_MEMBERS } from '../data/mockData';

const FixItContext = createContext(null);

const STORAGE_KEYS = {
  REQUESTS: 'fixit_requests_v1',
  USER: 'fixit_current_user_v1',
  REGISTERED_USERS: 'fixit_registered_users_v1',
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function FixItProvider({ children }) {
  const [requests, setRequests] = useState(() =>
    readStorage(STORAGE_KEYS.REQUESTS, INITIAL_REQUESTS)
  );
  const [registeredUsers, setRegisteredUsers] = useState(() =>
    readStorage(STORAGE_KEYS.REGISTERED_USERS, DEMO_USERS)
  );
  const [currentUser, setCurrentUser] = useState(() =>
    readStorage(STORAGE_KEYS.USER, DEMO_USERS[0])
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requests));
  }, [requests]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REGISTERED_USERS, JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  }, [currentUser]);

  const submitRequest = ({ title, description, category, priority, location }) => {
    const now = new Date().toISOString();
    const nextNumber = 1043 + requests.length;
    const newRequest = {
      id: `FX-${nextNumber}`,
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      status: 'Pending',
      location: location.trim() || 'Main Campus',
      reporterId: currentUser?.id || 'guest',
      reporterName: currentUser?.name || 'Campus User',
      reporterRole: currentUser?.role === 'staff' ? 'Staff' : 'User',
      assignedTo: '',
      resolutionNotes: '',
      createdAt: now,
      updatedAt: now,
      timeline: [
        {
          id: `ev-${Date.now()}`,
          status: 'Pending',
          actor: currentUser?.name || 'Campus User',
          actorRole: currentUser?.role === 'staff' ? 'Staff' : 'User',
          note: `Request submitted (${priority} priority · ${category}).`,
          timestamp: now,
        },
      ],
    };
    setRequests((prev) => [newRequest, ...prev]);
    return newRequest;
  };

  const assignRequest = (requestId, staffId) => {
    const staffMember = STAFF_MEMBERS.find((s) => s.id === staffId);
    const now = new Date().toISOString();
    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        const nextStatus = req.status === 'Pending' && staffId ? 'Assigned' : req.status;
        return {
          ...req,
          assignedTo: staffId,
          status: nextStatus,
          updatedAt: now,
          timeline: [
            ...req.timeline,
            {
              id: `ev-${Date.now()}`,
              status: nextStatus,
              actor: currentUser?.name || 'Staff',
              actorRole: 'Staff',
              note: staffMember
                ? `Assigned to ${staffMember.name} (${staffMember.role}).`
                : 'Assignment cleared.',
              timestamp: now,
            },
          ],
        };
      })
    );
  };

  const updateStatus = (requestId, newStatus, note = '') => {
    const now = new Date().toISOString();
    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        const eventNote =
          note.trim() || `Status updated from ${req.status} to ${newStatus}.`;
        return {
          ...req,
          status: newStatus,
          resolutionNotes:
            newStatus === 'Resolved' && note.trim() ? note.trim() : req.resolutionNotes,
          updatedAt: now,
          timeline: [
            ...req.timeline,
            {
              id: `ev-${Date.now()}`,
              status: newStatus,
              actor: currentUser?.name || 'Staff',
              actorRole: currentUser?.role === 'staff' ? 'Staff' : 'User',
              note: eventNote,
              timestamp: now,
            },
          ],
        };
      })
    );
  };

  const addComment = (requestId, commentText) => {
    if (!commentText.trim()) return;
    const now = new Date().toISOString();
    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        return {
          ...req,
          updatedAt: now,
          timeline: [
            ...req.timeline,
            {
              id: `ev-${Date.now()}`,
              status: req.status,
              actor: currentUser?.name || 'Campus User',
              actorRole: currentUser?.role === 'staff' ? 'Staff' : 'User',
              note: commentText.trim(),
              timestamp: now,
            },
          ],
        };
      })
    );
  };

  const saveResolutionNotes = (requestId, notes) => {
    const now = new Date().toISOString();
    setRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        return {
          ...req,
          resolutionNotes: notes.trim(),
          updatedAt: now,
          timeline: [
            ...req.timeline,
            {
              id: `ev-${Date.now()}`,
              status: req.status,
              actor: currentUser?.name || 'Staff',
              actorRole: 'Staff',
              note: `Resolution note recorded: ${notes.trim()}`,
              timestamp: now,
            },
          ],
        };
      })
    );
  };

  const loginWithEmail = (email) => {
    const found = registeredUsers.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!found) {
      return { ok: false, error: 'No account found with that email.' };
    }
    setCurrentUser(found);
    return { ok: true, user: found };
  };

  const registerUser = ({ name, email, role, department }) => {
    const exists = registeredUsers.some(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (exists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newUser = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role,
      department: department.trim() || (role === 'staff' ? 'Maintenance Staff' : 'Campus User'),
    };
    setRegisteredUsers((prev) => [...prev, newUser]);
    setCurrentUser(newUser);
    return { ok: true, user: newUser };
  };

  const switchDemoRole = (role) => {
    const match = registeredUsers.find((u) => u.role === role);
    if (match) setCurrentUser(match);
  };

  const logout = () => setCurrentUser(null);

  const resetDemoData = () => {
    setRequests(INITIAL_REQUESTS);
    setRegisteredUsers(DEMO_USERS);
    setCurrentUser(DEMO_USERS[0]);
  };

  return (
    <FixItContext.Provider
      value={{
        requests,
        staffMembers: STAFF_MEMBERS,
        currentUser,
        registeredUsers,
        submitRequest,
        assignRequest,
        updateStatus,
        addComment,
        saveResolutionNotes,
        loginWithEmail,
        registerUser,
        switchDemoRole,
        logout,
        resetDemoData,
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
