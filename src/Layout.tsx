import { NavLink, Outlet, useMatch } from 'react-router'
import SearchForm from './SearchForm'

function Layout() {
  const onSearchPage = useMatch('/search') !== null
  return (
    <div className="layout">
      <header className="sidebar">
        <h1>Jastodon</h1>
        <nav aria-label="Main">
          <ul>
            <li>
              <NavLink to="/">Home</NavLink>
            </li>
            <li>
              <NavLink to="/search">Search</NavLink>
            </li>
          </ul>
        </nav>
      </header>
      <main className="content">
        <Outlet />
      </main>
      {!onSearchPage && (
        <aside className="aside">
          <SearchForm />
        </aside>
      )}
    </div>
  )
}

export default Layout
