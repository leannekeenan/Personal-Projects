export function TodoList( { tasks }) {
    return ( 
    <ul className="list">
    {tasks.length === 0 && "No Current Tasks"}
    {tasks.map(tasks => {
      return (
        <todoItem 
        id={tasks.id} 
        completed={tasks.completed} 
        title={tasks.title}
        key={tasks.id}
        />
      )
    })}
  </ul>
  )
}