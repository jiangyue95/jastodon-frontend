import { Link } from 'react-router'
import { fetchFollowing, type CsrfToken, type Profile } from './api'
import { usePagedList } from './usePagedList'
import AccountCard from './AccountCard';

type Props = {
  csrf: CsrfToken
  profile: Profile
  onLoggedOut: () => void
}

function FollowingPage({ csrf, profile, onLoggedOut }: Props) {
  const { state, loadMore } = usePagedList(fetchFollowing, onLoggedOut)

  function renderBody() {
    if (state.kind === 'loading') return <p>Loading...</p>
    if (state.kind === 'error') return <p>Something went wrong: {state.message}</p>
    if (state.items.length === 0) {
      return (
        <p>
          You don't follow anyone yet. <Link to="/search">Search for an account</Link>
        </p>
      )
    }
    return (
      <>
        <ul className="following-list">
          {state.items.map((item) => (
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
