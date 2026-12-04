import { Link } from 'react-router'
import type { CsrfToken, Profile } from './api'
import Avatar from './Avatar'
import AvatarEditor from './AvatarEditor'
import NoteList from './NoteList'

type Props = {
  csrf: CsrfToken
  profile: Profile
  onAvatarChanged: (url: string) => void
  onLoggedOut: () => void
}

function ProfilePage({ csrf, profile, onAvatarChanged, onLoggedOut }: Props) {
  return (
    <>
      <section className="profile" aria-label="Profile">
        <div className="profile-top">
          <Avatar key={profile.avatarUrl} url={profile.avatarUrl} size={96} />
          <AvatarEditor
            csrf={csrf}
            onAvatarChanged={onAvatarChanged}
            onLoggedOut={onLoggedOut}
          />
        </div>
        <h2 className="profile-name">{profile.username}</h2>
        <p className="profile-handle">@{profile.acct}</p>
        <p className="profile-links">
          <Link to={`/@${profile.username}/following`}>Following</Link>
        </p>
      </section>
      <h3 className="profile-posts-title">Posts</h3>
      <NoteList profile={profile} onLoggedOut={onLoggedOut} />
    </>
  )
}

export default ProfilePage
