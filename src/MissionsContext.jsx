import { createContext, useContext, useEffect, useMemo, useState } from "react";

const MissionsContext = createContext(null);

// Structure de base d'une mission :
// {
//   id: string,
//   title: string,
//   description: string,
//   status: "nouvelle" | "en_cours" | "terminee",
//   assignedTo: string, // username de l'agent
//   createdBy: string,  // "admin"
//   steps: [{ id, content, author, createdAt }],
//   reports: [{ id, content, author, createdAt }],
//   messages: [{
//     id,
//     content,
//     author,
//     type: "broadcast" | "private",
//     recipient: string | null,
//     createdAt,
//     readBy: [username]
//   }]
// }

export function MissionsProvider({ children }) {
  const [missions, setMissions] = useState([]);

  // Chargement depuis localStorage
  useEffect(() => {
    const stored = window.localStorage.getItem("missions");
    if (stored) {
      try {
        setMissions(JSON.parse(stored));
      } catch {
        window.localStorage.removeItem("missions");
      }
    }
  }, []);

  // Sauvegarde dans localStorage
  useEffect(() => {
    window.localStorage.setItem("missions", JSON.stringify(missions));
  }, [missions]);

  function createMission({ title, description, assignedTo, createdBy }) {
    const newMission = {
      id: String(Date.now()),
      title,
      description,
      status: "nouvelle",
      assignedTo,
      createdBy,
      steps: [],
      reports: [],
      messages: [],
    };
    setMissions((prev) => [...prev, newMission]);
  }

  function updateMissionStatus({ missionId, status }) {
    setMissions((prev) =>
      prev.map((m) =>
        m.id === missionId
          ? {
              ...m,
              status,
            }
          : m
      )
    );
  }

  function addStep({ missionId, content, author }) {
    const step = {
      id: String(Date.now()),
      content,
      author,
      createdAt: new Date().toISOString(),
    };
    setMissions((prev) =>
      prev.map((m) =>
        m.id === missionId
          ? {
              ...m,
              steps: [...m.steps, step],
            }
          : m
      )
    );
  }

  function addReport({ missionId, content, author }) {
    const report = {
      id: String(Date.now()),
      content,
      author,
      createdAt: new Date().toISOString(),
    };
    setMissions((prev) =>
      prev.map((m) =>
        m.id === missionId
          ? {
              ...m,
              reports: [...m.reports, report],
            }
          : m
      )
    );
  }

  function addMessage({ missionId, content, author, type, recipient }) {
    const message = {
      id: String(Date.now()),
      content,
      author,
      type, // "broadcast" ou "private"
      recipient: type === "private" ? recipient : null,
      createdAt: new Date().toISOString(),
      readBy: [author], // l'auteur a déjà "lu" son propre message
    };

    setMissions((prev) =>
      prev.map((m) =>
        m.id === missionId
          ? {
              ...m,
              messages: [...m.messages, message],
            }
          : m
      )
    );
  }

  function markMessagesReadForUser({ username }) {
    setMissions((prev) =>
      prev.map((m) => ({
        ...m,
        messages: m.messages.map((msg) =>
          msg.readBy.includes(username)
            ? msg
            : { ...msg, readBy: [...msg.readBy, username] }
        ),
      }))
    );
  }

  const getNotificationsForUser = (username) => {
    if (!username) return [];
    const notifications = [];

    missions.forEach((mission) => {
      mission.messages.forEach((msg) => {
        const isForUser =
          msg.type === "broadcast" ||
          (msg.type === "private" && msg.recipient === username);
        const isUnread = !msg.readBy.includes(username);
        if (isForUser && isUnread) {
          notifications.push({
            missionId: mission.id,
            missionTitle: mission.title,
            message: msg,
          });
        }
      });
    });

    return notifications;
  };

  const value = useMemo(
    () => ({
      missions,
      createMission,
      updateMissionStatus,
      addStep,
      addReport,
      addMessage,
      markMessagesReadForUser,
      getNotificationsForUser,
    }),
    [missions]
  );

  return (
    <MissionsContext.Provider value={value}>
      {children}
    </MissionsContext.Provider>
  );
}

export function useMissions() {
  const ctx = useContext(MissionsContext);
  if (!ctx) {
    throw new Error("useMissions must be used within a MissionsProvider");
  }
  return ctx;
}

