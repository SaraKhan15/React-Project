import { useEffect, useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from './app/hooks';
import { fetchUsers, selectUser } from './features/users/usersSlice';
import './App.css';

function App() {
  const dispatch = useAppDispatch();
  const { users, status, error, selectedUserId } = useAppSelector(
    (state) => state.users,
  );
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (status === 'idle') {
      void dispatch(fetchUsers());
    }
  }, [dispatch, status]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => user.name.toLowerCase().includes(query));
  }, [search, users]);

  const selectedUser = users.find((user) => user.id === selectedUserId);

  const cityCounts = useMemo(() => {
    return users.reduce<Record<string, number>>((counts, user) => {
      counts[user.address.city] = (counts[user.address.city] ?? 0) + 1;
      return counts;
    }, {});
  }, [users]);

  return (
    <main className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">PEOPLE DIRECTORY</p>
          <h1>Users</h1>
          <p className="subtitle">Browse and search the user directory.</p>
        </div>
        <span className="user-count">{users.length} users</span>
      </header>

      {status === 'loading' && <p className="notice">Loading users…</p>}

      {status === 'failed' && (
        <div className="notice error" role="alert">
          <span>{error}</span>
          <button onClick={() => void dispatch(fetchUsers())}>Try again</button>
        </div>
      )}

      {status === 'succeeded' && (
        <>
          <section className="content-grid">
            <div className="panel">
              <label className="search-label" htmlFor="user-search">
                Search by name
              </label>
              <input
                id="user-search"
                className="search-input"
                type="search"
                placeholder="e.g. Leanne Graham"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Company</th>
                      <th>City</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr
                        key={user.id}
                        className={selectedUserId === user.id ? 'selected' : ''}
                        onClick={() => dispatch(selectUser(user.id))}
                        aria-selected={selectedUserId === user.id}
                      >
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td>{user.company.name}</td>
                        <td>{user.address.city}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredUsers.length === 0 && (
                  <p className="empty">No users match that name.</p>
                )}
              </div>
            </div>

            <aside className="panel details">
              <p className="eyebrow">SELECTED USER</p>
              {selectedUser ? (
                <>
                  <h2>{selectedUser.name}</h2>
                  <dl>
                    <dt>Email</dt>
                    <dd>{selectedUser.email}</dd>
                    <dt>Company</dt>
                    <dd>{selectedUser.company.name}</dd>
                    <dt>City</dt>
                    <dd>{selectedUser.address.city}</dd>
                  </dl>
                </>
              ) : (
                <p className="muted">Select a row to see user details.</p>
              )}
            </aside>
          </section>

          <section className="panel summary">
            <p className="eyebrow">USERS BY CITY</p>
            <div className="city-list">
              {Object.entries(cityCounts).map(([city, count]) => (
                <span className="city-chip" key={city}>
                  {city} <strong>{count}</strong>
                </span>
              ))}
            </div>
          </section>
        </>
      )}
    </main>
  );
}

export default App;