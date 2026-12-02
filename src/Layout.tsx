import { NavLink, Outlet } from 'react-router'

function Layout() {
  return (
    <div className="layout">
      <header className="sidebar">
        <h1>Jastodon</h1>
        <nav aria-label="Main">
          <ul>
            <li>
              <NavLink to="/">Home</NavLink>
            </li>
          </ul>
        </nav>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
