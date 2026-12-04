import { useEffect, useState, type ReactNode } from 'react'
import { Route, Routes } from 'react-router'
import { fetchCsrf, fetchProfile, type CsrfToken, type Profile } from './api'
import HomePage from './HomePage'
import Layout from './Layout'
import NotFound from './NotFound'
import SearchPage from './SearchPage'
import ProfilePage from './ProfilePage'
import FollowingPage from './FollowingPage'

type PageState =
  | { kind: 'loading' }
  | { kind: 'loggedOut' }
  | { kind: 'loggedIn'; csrf: CsrfToken; profile: Profile }
  | { kind: 'error'; message: string }

function App() {
  const [state, setState] = useState<PageState>({ kind: 'loading' })

  useEffect(() => {
    Promise.all([fetchCsrf(), fetchProfile()])
      .then(([csrfResult, profileResult]) => {
        if (csrfResult.kind === 'loggedOut' || profileResult.kind === 'loggedOut') {
          setState({ kind: 'loggedOut' })
          return
        }
        setState({
          kind: 'loggedIn',
          csrf: csrfResult.csrf,
          profile: profileResult.profile
        })
      })
      .catch((error: unknown) => setState({ kind: 'error', message: String(error) }))
  }, [])

  function handleAvatarChanged(avatarUrl: string) {
    setState((current) =>
      current.kind === 'loggedIn'
        ? { ...current, profile: { ...current.profile, avatarUrl } }
        : current,
    )
  }

  function handleLoggedOut() {
    setState({ kind: 'loggedOut' })
  }

  if (state.kind === 'loading') {
    return <StatusPage><p>Loading...</p></StatusPage>
  }
  if (state.kind === 'loggedOut') {
    return <StatusPage><a href="/oauth2/authorization/github">Log in with GitHub</a></StatusPage>
  }
  if (state.kind === 'error') {
    return <StatusPage><p>Something went wrong: {state.message}</p></StatusPage>
  }
  return (
    <Routes>
      <Route element={<Layout username={state.profile.username} />}>
        <Route
          index
          element={
            <HomePage
              csrf={state.csrf}
              profile={state.profile}
              onAvatarChanged={handleAvatarChanged}
              onLoggedOut={handleLoggedOut}
            />
          }
        />
        <Route
          path="search"
          element={<SearchPage csrf={state.csrf} profile={state.profile} onLoggedOut={handleLoggedOut} />}
        />
        <Route
          path={`@${state.profile.username}`}
          element={
            <ProfilePage
              csrf={state.csrf}
              profile={state.profile}
              onAvatarChanged={handleAvatarChanged}
              onLoggedOut={handleLoggedOut}
            />
          }
        />
        <Route
          path={`@${state.profile.username}/following`}
          element={<FollowingPage csrf={state.csrf} profile={state.profile} onLoggedOut={handleLoggedOut} />}
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

function StatusPage({ children }: { children: ReactNode }) {
  return (
    <main className="status-page">
      <h1>Jastodon</h1>
      {children}
    </main>
  )
}

export default App
