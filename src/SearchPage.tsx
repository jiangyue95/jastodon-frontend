import { useSearchParams } from 'react-router'
import { lookupAccount, type Account, type CsrfToken, type FollowState, type Profile } from './api'
import { parseHandle } from './handle'
import { useEffect, useEffectEvent, useState, type ReactNode } from 'react'
import SearchForm from './SearchForm'
import AccountCard from './AccountCard'

const INVALID_HANDLE = 'Enter the full handle of an account on another server, like alice@mastodon.social.'

type Props = {
  profile: Profile
  csrf: CsrfToken
  onLoggedOut: () => void
}

function SearchPage({ csrf, profile, onLoggedOut }: Props) {
  const [searchParams] = useSearchParams()
  const query = searchParams.get('q') ?? ''
  const handle = parseHandle(query)
  const ownHost = parseHandle(profile.acct)?.host.toLowerCase()

  let content: ReactNode
  if (query.trim() === '') {
    content = <p>Search for an account by its handle, like alice@mastodon.social.</p>
  } else if (handle === null) {
    content = <p>{INVALID_HANDLE}</p>
  } else if (handle.host.toLowerCase() === ownHost) {
    content = <p>That handle is on this server. Search for an account on another server.</p>
  } else {
    const acct = `${handle.username}@${handle.host}`
    content = <SearchResult key={acct} acct={acct} csrf={csrf} onLoggedOut={onLoggedOut} />
  }

  return (
    <>
      <SearchForm key={query} initialQuery={query} />
      <section className="search-result" aria-label="Search result">
        {content}
      </section>
    </>
  )
}

type ResultState =
  | { kind: 'searching' }
  | { kind: 'found'; account: Account; state: FollowState | null }
  | { kind: 'invalid' }
  | { kind: 'notFound' }
  | { kind: 'error'; message: string }

type ResultProps = {
  acct: string
  csrf: CsrfToken
  onLoggedOut: () => void
}

function SearchResult({ acct, csrf, onLoggedOut }: ResultProps) {
  const [result, setResult] = useState<ResultState>({ kind: 'searching' })
  const handleLoggedOut = useEffectEvent(onLoggedOut)

  useEffect(() => {
    let ignore = false
    lookupAccount(acct)
      .then((found) => {
        if (ignore) return
        if (found.kind === 'loggedOut') {
          handleLoggedOut()
        } else {
          setResult(found)
        }
      })
      .catch((error: unknown) => {
        if (ignore) return
        setResult({ kind: 'error', message: String(error) })
      })
    return () => {
      ignore = true
    }
  }, [acct])

  if (result.kind === 'searching') return <p>Searching...</p>
  if (result.kind === 'invalid') return <p>{INVALID_HANDLE}</p>
  if (result.kind === 'notFound') return <p>No account found for @{acct}.</p>
  if (result.kind === 'error') return <p>Something went wrong: {result.message}</p>
  return (
    <AccountCard
      account={result.account}
      initialState={result.state}
      csrf={csrf}
      onLoggedOut={onLoggedOut}
    />
  )
}

export default SearchPage
