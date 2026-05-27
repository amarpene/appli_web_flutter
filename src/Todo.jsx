import { useState } from "react"

function Todo() {
  const [inputValue, setInputValue] = useState("")
  const [todos, setTodos] = useState([])

  const handleSubmit = (e) => {
    e.preventDefault()
    const text = inputValue.trim()
    if (!text) return
    setTodos((prev) => [
      ...prev,
      { id: crypto.randomUUID?.() ?? Date.now(), text, done: false },
    ])
    setInputValue("")
  }

  const toggleDone = (id) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    )
  }

  const removeTodo = (id) => {
    setTodos((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <div className="todo-container">
      <h2>Todo</h2>
      <form onSubmit={handleSubmit} className="todo-form">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Nouvelle tâche..."
          className="todo-input"
          aria-label="Nouvelle tâche"
        />
        <button type="submit" className="todo-submit">
          Ajouter
        </button>
      </form>
      <ul className="todo-list" aria-label="Liste des tâches">
        {todos.length === 0 ? (
          <li className="todo-empty">Aucune tâche pour le moment.</li>
        ) : (
          todos.map((todo) => (
            <li
              key={todo.id}
              className={`todo-item ${todo.done ? "todo-item--done" : ""}`}
            >
              <label className="todo-item-label">
                <input
                  type="checkbox"
                  checked={todo.done}
                  onChange={() => toggleDone(todo.id)}
                  aria-label={`Marquer « ${todo.text} » comme faite`}
                />
                <span className="todo-item-text">{todo.text}</span>
              </label>
              <button
                type="button"
                onClick={() => removeTodo(todo.id)}
                className="todo-delete"
                aria-label={`Supprimer « ${todo.text} »`}
              >
                Supprimer
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  )
}

export default Todo
