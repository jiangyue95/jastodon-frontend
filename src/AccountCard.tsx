import type { Account } from './api'
import Avatar from './Avatar'

type Props = {
  account: Account
}

function AccountCard({ account }: Props) {
  const username = account.acct.split('@')[0]
  const name = account.name !== null && account.name.trim() !== '' ? account.name : username

  return (
    <article className="account-card">
      <Avatar url={account.avatarUrl} size={48} alt="" />
      <div className="account-names">
        <span className="account-name">{name}</span>
        <span className="account-handle">@{account.acct}</span>
      </div>
    </article>
  )
}

export default AccountCard
