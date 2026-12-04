import { useId, useRef, useState } from 'react'
import { followAccount, unfollowAccount, type Account, type CsrfToken, type FollowState } from './api'
import Avatar from './Avatar'

const ACTION_FAILED = 'Something went wrong. Try again later.'

type Props = {
  account: Account
  initialState: FollowState | null
  csrf: CsrfToken
  onLoggedOut: () => void
}

function AccountCard({ account, initialState, csrf, onLoggedOut }: Props) {
  const [followState, setFollowState] = useState(initialState)
  const [busy, setBusy] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  const username = account.acct.split('@')[0]
  const name = account.name !== null && account.name.trim() !== '' ? account.name : username
  const pending = followState === 'PENDING'

  async function follow() {
    setBusy(true)
    setErrorMessage(null)
    try {
      const result = await followAccount(csrf, account.id)
      if (result.kind === 'loggedOut') {
        onLoggedOut()
        return
      }
      if (result.kind === 'notFound') {
        setErrorMessage(ACTION_FAILED)
        return
      }
      setFollowState(result.state)
    } catch (error: unknown) {
      console.error('Cannot follow the account', error)
      setErrorMessage(ACTION_FAILED)
    } finally {
      setBusy(false)
    }
  }

  async function unfollow() {
    dialogRef.current?.close()
    setBusy(true)
    setErrorMessage(null)
    try {
      const result = await unfollowAccount(csrf, account.id)
      if (result.kind === 'loggedOut') {
        onLoggedOut()
        return
      }
      if (result.kind === 'notFound') {
        setErrorMessage(ACTION_FAILED)
        return
      }
      setFollowState(null)
    } catch (error: unknown) {
      console.error('Cannot unfollow the account', error)
      setErrorMessage(ACTION_FAILED)
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="account-card">
      <Avatar url={account.avatarUrl} size={48} alt="" />
      <div className="account-names">
        <span className="account-name">{name}</span>
        <span className="account-handle">@{account.acct}</span>
      </div>
      {followState === null ? (
        <button type="button" onClick={follow} disabled={busy}>
          Follow
        </button>
      ) : (
        <button type="button" onClick={() => dialogRef.current?.showModal()} disabled={busy}>
          {pending ? 'Cancel request' : 'Unfollow'}
        </button>
      )}
      {errorMessage !== null && (
        <p role="alert" className="account-error">{errorMessage}</p>
      )}
      <dialog ref={dialogRef} aria-labelledby={titleId}>
        <h2 id={titleId}>
          {pending
            ? `Cancel your follow request to @${account.acct}?`
            : `Unfollow @${account.acct}?`}
        </h2>
        <button type="button" onClick={unfollow}>
          {pending ? 'Cancel request' : 'Unfollow'}
        </button>
        <button type="button" onClick={() => dialogRef.current?.close()}>
          {pending ? 'Keep request' : 'Keep following'}
        </button>
      </dialog>
    </article>
  )
}

export default AccountCard
