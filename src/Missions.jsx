import { useState } from "react";
import { useAuth } from "./AuthContext.jsx";
import { useMissions } from "./MissionsContext.jsx";

function Missions() {
  const { user } = useAuth();
  const {
    missions,
    createMission,
    updateMissionStatus,
    addStep,
    addReport,
    addMessage,
    getNotificationsForUser,
    markMessagesReadForUser,
  } = useMissions();

  const [newMission, setNewMission] = useState({
    title: "",
    description: "",
    assignedTo: "",
  });

  const [newStepByMission, setNewStepByMission] = useState({});
  const [newReportByMission, setNewReportByMission] = useState({});
  const [newMessageByMission, setNewMessageByMission] = useState({});

  const username = user?.username ?? "";
  const isAdmin = username === "admin"; // Rôle admin unique

  const notifications = getNotificationsForUser(username);

  function handleCreateMission(e) {
    e.preventDefault();

    if (!newMission.title || !newMission.assignedTo) {
      return;
    }

    createMission({
      title: newMission.title,
      description: newMission.description,
      assignedTo: newMission.assignedTo,
      createdBy: username || "admin",
    });

    setNewMission({
      title: "",
      description: "",
      assignedTo: "",
    });
  }

  function handleUpdateStatus(missionId, status) {
    updateMissionStatus({ missionId, status });
  }

  function handleAddStep(missionId) {
    const content = newStepByMission[missionId]?.trim();
    if (!content || !username) return;

    addStep({ missionId, content, author: username });
    setNewStepByMission((prev) => ({ ...prev, [missionId]: "" }));
  }

  function handleAddReport(missionId) {
    const content = newReportByMission[missionId]?.trim();
    if (!content || !username) return;

    addReport({ missionId, content, author: username });
    setNewReportByMission((prev) => ({ ...prev, [missionId]: "" }));
  }

  function handleAddMessage(missionId) {
    const draft = newMessageByMission[missionId] || {
      content: "",
      type: "broadcast",
      recipient: "",
    };

    const content = draft.content.trim();
    const type = draft.type;
    const recipient =
      type === "private" ? draft.recipient.trim() : null;

    if (!content || !username) return;
    if (type === "private" && !recipient) return;

    addMessage({
      missionId,
      content,
      author: username,
      type,
      recipient,
    });

    setNewMessageByMission((prev) => ({
      ...prev,
      [missionId]: { content: "", type: draft.type, recipient: draft.recipient },
    }));
  }

  function getVisibleMissions() {
    if (isAdmin) return missions;
    return missions.filter((m) => m.assignedTo === username);
  }

  function formatDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    return d.toLocaleString();
  }

  function handleMarkAllRead() {
    if (!username) return;
    markMessagesReadForUser({ username });
  }

  const visibleMissions = getVisibleMissions();

  return (
    <div>
      <h1>Gestion des missions</h1>

      {/* Notifications globales */}
      <section style={{ marginBottom: "1.5rem" }}>
        <h2>Notifications</h2>
        {notifications.length === 0 ? (
          <p>Aucune nouvelle notification.</p>
        ) : (
          <>
            <p>
              Vous avez <strong>{notifications.length}</strong>{" "}
              notification(s) non lue(s).
            </p>
            <button type="button" onClick={handleMarkAllRead}>
              Tout marquer comme lu
            </button>
            <ul>
              {notifications.map((notif) => (
                <li key={notif.message.id}>
                  [Mission: {notif.missionTitle}]{" "}
                  {notif.message.type === "broadcast"
                    ? "(Broadcast)"
                    : `(Privé pour ${notif.message.recipient})`}{" "}
                  - {notif.message.content}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {/* Création de mission par l'admin */}
      {isAdmin && (
        <section style={{ marginBottom: "2rem" }}>
          <h2>Créer une mission (admin)</h2>
          <form onSubmit={handleCreateMission}>
            <div>
              <label>
                Titre :
                <input
                  type="text"
                  value={newMission.title}
                  onChange={(e) =>
                    setNewMission((prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                />
              </label>
            </div>
            <div>
              <label>
                Description :
                <textarea
                  value={newMission.description}
                  onChange={(e) =>
                    setNewMission((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                />
              </label>
            </div>
            <div>
              <label>
                Assigner à (username de l&apos;agent) :
                <input
                  type="text"
                  value={newMission.assignedTo}
                  onChange={(e) =>
                    setNewMission((prev) => ({
                      ...prev,
                      assignedTo: e.target.value,
                    }))
                  }
                />
              </label>
            </div>
            <button type="submit">Créer la mission</button>
          </form>
        </section>
      )}

      {/* Liste des missions visibles pour l'utilisateur courant */}
      <section>
        <h2>Mes missions</h2>
        {visibleMissions.length === 0 ? (
          <p>Aucune mission pour le moment.</p>
        ) : (
          visibleMissions.map((mission) => (
            <div
              key={mission.id}
              style={{
                border: "1px solid #ccc",
                padding: "1rem",
                marginBottom: "1rem",
                textAlign: "left",
              }}
            >
              <h3>
                {mission.title}{" "}
                <span style={{ fontSize: "0.9rem" }}>
                  (assignée à : {mission.assignedTo})
                </span>
              </h3>
              <p>{mission.description}</p>
              <p>
                Statut :{" "}
                <strong>{mission.status}</strong>
              </p>

              {/* Changement de statut (admin ou agent assigné) */}
              {(isAdmin || mission.assignedTo === username) && (
                <div style={{ marginBottom: "0.75rem" }}>
                  <label>
                    Modifier le statut :
                    <select
                      value={mission.status}
                      onChange={(e) =>
                        handleUpdateStatus(mission.id, e.target.value)
                      }
                      style={{ marginLeft: "0.5rem" }}
                    >
                      <option value="nouvelle">Nouvelle</option>
                      <option value="en_cours">En cours</option>
                      <option value="terminee">Terminée</option>
                    </select>
                  </label>
                </div>
              )}

              {/* Steps */}
              <div style={{ marginBottom: "0.75rem" }}>
                <h4>Steps</h4>
                {mission.steps.length === 0 ? (
                  <p>Aucun step pour le moment.</p>
                ) : (
                  <ul>
                    {mission.steps.map((step) => (
                      <li key={step.id}>
                        [{formatDate(step.createdAt)}] {step.author} :{" "}
                        {step.content}
                      </li>
                    ))}
                  </ul>
                )}
                {(isAdmin || mission.assignedTo === username) && (
                  <div>
                    <textarea
                      placeholder="Ajouter un step..."
                      value={newStepByMission[mission.id] || ""}
                      onChange={(e) =>
                        setNewStepByMission((prev) => ({
                          ...prev,
                          [mission.id]: e.target.value,
                        }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() => handleAddStep(mission.id)}
                    >
                      Ajouter un step
                    </button>
                  </div>
                )}
              </div>

              {/* Rapports */}
              <div style={{ marginBottom: "0.75rem" }}>
                <h4>Rapports</h4>
                {mission.reports.length === 0 ? (
                  <p>Aucun rapport pour le moment.</p>
                ) : (
                  <ul>
                    {mission.reports.map((report) => (
                      <li key={report.id}>
                        [{formatDate(report.createdAt)}] {report.author} :{" "}
                        {report.content}
                      </li>
                    ))}
                  </ul>
                )}
                {(isAdmin || mission.assignedTo === username) && (
                  <div>
                    <textarea
                      placeholder="Ajouter un rapport..."
                      value={newReportByMission[mission.id] || ""}
                      onChange={(e) =>
                        setNewReportByMission((prev) => ({
                          ...prev,
                          [mission.id]: e.target.value,
                        }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() => handleAddReport(mission.id)}
                    >
                      Ajouter un rapport
                    </button>
                  </div>
                )}
              </div>

              {/* Messages / conversation */}
              <div>
                <h4>Conversation</h4>
                {mission.messages.length === 0 ? (
                  <p>Aucun message pour le moment.</p>
                ) : (
                  <ul>
                    {mission.messages.map((msg) => (
                      <li key={msg.id}>
                        [{formatDate(msg.createdAt)}] {msg.author}{" "}
                        {msg.type === "broadcast"
                          ? "(Broadcast)"
                          : `(Privé pour ${msg.recipient})`}
                        : {msg.content}
                      </li>
                    ))}
                  </ul>
                )}

                {(isAdmin || mission.assignedTo === username) && (
                  <div>
                    <textarea
                      placeholder="Envoyer un message..."
                      value={newMessageByMission[mission.id]?.content || ""}
                      onChange={(e) =>
                        setNewMessageByMission((prev) => ({
                          ...prev,
                          [mission.id]: {
                            ...(prev[mission.id] || {
                              content: "",
                              type: "broadcast",
                              recipient: "",
                            }),
                            content: e.target.value,
                          },
                        }))
                      }
                    />
                    <div>
                      <label>
                        Type de message :
                        <select
                          value={
                            newMessageByMission[mission.id]?.type ||
                            "broadcast"
                          }
                          onChange={(e) =>
                            setNewMessageByMission((prev) => ({
                              ...prev,
                              [mission.id]: {
                                ...(prev[mission.id] || {
                                  content: "",
                                  type: "broadcast",
                                  recipient: "",
                                }),
                                type: e.target.value,
                              },
                            }))
                          }
                          style={{ marginLeft: "0.5rem" }}
                        >
                          <option value="broadcast">Broadcast (tout le monde)</option>
                          <option value="private">Privé</option>
                        </select>
                      </label>
                    </div>
                    {newMessageByMission[mission.id]?.type === "private" && (
                      <div>
                        <label>
                          Destinataire (username) :
                          <input
                            type="text"
                            value={
                              newMessageByMission[mission.id]?.recipient || ""
                            }
                            onChange={(e) =>
                              setNewMessageByMission((prev) => ({
                                ...prev,
                                [mission.id]: {
                                  ...(prev[mission.id] || {
                                    content: "",
                                    type: "private",
                                    recipient: "",
                                  }),
                                  recipient: e.target.value,
                                },
                              }))
                            }
                          />
                        </label>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => handleAddMessage(mission.id)}
                    >
                      Envoyer le message
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default Missions;

