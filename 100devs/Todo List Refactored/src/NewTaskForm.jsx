import { useState } from "react"

export function NewTaskForm( { onSubmit } ) {

  const [newItem, setNewItem] = useState("")
  

  function handleSubmit(e) {
    e.preventDefault();

    if(newItem === "") return
    onSubmit(newItem);

    setNewItem("")
  }

  return <form onSubmit={handleSubmit} className="new-item-form">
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
}