export function todoItem( {completed, id, title}) {
    return <li>
      <label>
        <input 
        type="checkbox" 
        checked={completed} 
        //onChange={e => toggleTask(id, e.target.checked)}
        />
        {title}
      </label>
      
      <button 
      //onClick={() => deleteTask(id)} 
      className="btn btn-danger">delete</button>
      </li>
}