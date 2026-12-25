import { useEffect, useState } from "react"
import "./styles.css"
import { NewTaskForm } from "./NewTaskForm"
import { TaskList } from "./TaskList"

export default function App() {
  const [tasks, setTasks] = useState(() => {
    const localValue = localStorage.getItem("ITEM")
    if(localValue == null) return []
    return JSON.parse(localValue)
  })

  useEffect(() => {
    localStorage.setItem("ITEM", JSON.stringify(tasks))
  }, [tasks])
  
  function addTask(title) {
    setTasks((currentTasks) => {
      return [
        ...currentTasks,
        {
          id: crypto.randomUUID(),
          title,
          completed: false
        }
      ]
    })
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
  <NewTaskForm onSubmit={addTask}/>
  
  <h1 className="header">Task List</h1>

 <TaskList 
    tasks={tasks}  
    toggleTask={toggleTask} 
    deleteTask={deleteTask}
  />
  </>
}