import { useEffect, useState } from 'react';

export default function TimesheetHeader() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch('/api/me')
      .then((res) => (res.ok ? res.json() : null))
      .then(setUser);
  }, []);

  const now = new Date();
  const week = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
  const month = new Date(now.getFullYear(), now.getMonth(), 1);
  const since = week < month ? week : month;

  return (
    <header>
      <h1>My Hours</h1>
      {user && (
        <p>
          <strong>{user.firstName} {user.lastName}</strong><br />
          Employee ID: {user.employeeId}<br />
          Log period: {since.toLocaleDateString()} to {now.toLocaleDateString()}
        </p>
      )}
      <button className="no-print" onClick={() => window.print()}>Print or save as PDF</button>
    </header>
  );
}