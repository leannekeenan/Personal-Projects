import { useState } from "react"
import "./styles.css"

export default function App() {
  const [newItem, setNewItem] = useState("")
  const [tasks, setTasks] = useState([])

  function handleSubmit(e) {
    e.preventDefault();

    setTasks((currentTasks) => {
      return [
        ...currentTasks,
        {
          id: crypto.randomUUID(),
          title: newItem,
          completed: false
        }
      ]
    })

    setNewItem("")
  }

  function toggleTask(id, completed) {
    setTasks(currentTasks => {
      return currentTasks.map(task => {
        if(task.id === id) {
          return {...task, completed}
        }
        return task
      })
    })
  }

  function deleteTask(id) {
    setTasks(currentTasks => {
      return currentTasks.filter(task => task.id !== id)
    })
  }

  console.log(tasks)
  return <>
  <form onSubmit={handleSubmit} className="new-item-form">
    <div className="form-row">
      <label htmlFor="new-item">New Task</label>
      <input 
        value={newItem} 
        onChange={e => setNewItem(e.target.value)} 
        type="text" 
        id="new-item" 
      />
    </div>
    <button className="btn">add</button>
  </form>
  
  <h1 className="header">Task List</h1>

  <ul className="list">
    {tasks.map(task => {
      return (
      <li key={task.id}>
      <label>
        <input type="checkbox" checked={task.completed} onChange={e => toggleTask(task.id, e.target.checked)}/>
        {task.title}
      </label>
      
      <button onClick={() => deleteTask(task.id)} className="btn btn-danger">delete</button>
      </li>)
    })}
    
  </ul>
  </>
}