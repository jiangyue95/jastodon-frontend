import { useEffect, useEffectEvent, useState } from 'react'
import { Link } from 'react-router'
import { fetchFollowing, type CsrfToken, type FollowedAccount, type Profile } from './api'
import AccountCard from './AccountCard';

type ListState =
  | { kind: 'loading' }
  | { kind: 'loaded'; following: FollowedAccount[]; next: string | null; loadingMore: boolean }
  | { kind: 'error'; message: string }

type Props = {
  csrf: CsrfToken
  profile: Profile
  onLoggedOut: () => void
}

function FollowingPage({ csrf, profile, onLoggedOut }: Props) {
  const [state, setState] = useState<ListState>({ kind: 'loading' })
  const handleLoggedOut = useEffectEvent(onLoggedOut)

  useEffect(() => {
    let ignore = false
    fetchFollowing(null)
      .then((result) => {
        if (ignore) return
        if (result.kind === 'loggedOut') {
          handleLoggedOut()
        } else {
          setState({
            kind: 'loaded',
            following: result.following,
            next: result.next,
            loadingMore: false,
          })
        }
      })
      .catch((error: unknown) => {
        if (ignore) return
        setState({ kind: 'error', message: String(error) })
      })
    return () => {
      ignore = true
    }
  }, [])

  async function loadMore() {
    if (state.kind !== 'loaded' || state.next === null) return
    setState({ ...state, loadingMore: true })
    try {
      const result = await fetchFollowing(state.next)
      if (result.kind === 'loggedOut') {
        onLoggedOut()
        return
      }
      setState({
        kind: 'loaded',
        following: [...state.following, ...result.following],
        next: result.next,
        loadingMore: false
      })
    } catch (error: unknown) {
      setState({ kind: 'error', message: String(error) })
    }
  }

  function renderBody() {
    if (state.kind === 'loading') return <p>Loading...</p>
    if (state.kind === 'error') return <p>Something went wrong: {state.message}</p>
    if (state.following.length === 0) {
      return (
        <p>
          You don't follow anyone yet. <Link to="/search">Search for an account</Link>
        </p>
      )
    }
    return (
      <>
        <ul className="following-list">
          {state.following.map((item) => (
            <li key={item.account.id}>
              <AccountCard
                account={item.account}
                initialState={item.state}
                csrf={csrf}
                onLoggedOut={onLoggedOut}
              />
            </li>
          ))}
        </ul>
        {state.next !== null && (
          <button type="button" onClick={loadMore} disabled={state.loadingMore}>
            Load more
          </button>
        )}
      </>
    )
  }

  return (
    <>
    <header className="page-header">
      <Link to={`/@${profile.username}`} className='back-link' aria-label="Back to profile">
        ←
      </Link>
      <div className="page-header-names">
        <span className="page-header-name">{profile.username}</span>
        <span className="page-header-handle">@{profile.acct}</span>
      </div>
    </header>
      <h2 className="page-title">Following</h2>
      {renderBody()}
    </>
  )
}

export default FollowingPage
