import { useState } from 'react'
import type { CsrfToken, Profile } from './api'
import ProfileHeader from './ProfileHeader'
import ComposeForm from './ComposeForm'
import NoteList from './NoteList'

type Props = {
  csrf: CsrfToken
  profile: Profile
  onAvatarChanged: (url: string) => void
  onLoggedOut: () => void
}

function HomePage({ csrf, profile, onAvatarChanged, onLoggedOut}: Props) {
  const [posted, setPosted] = useState(0)

  return (
    <>
      <ProfileHeader
        avatarUrl={profile.avatarUrl}
        csrf={csrf}
        onAvatarChanged={onAvatarChanged}
        onLoggedOut={onLoggedOut}
      />
      <ComposeForm
        csrf={csrf}
        onLoggedOut={onLoggedOut}
        onPosted={() => setPosted((count) => count + 1)}
      />
      <NoteList
        key={posted}
        profile={profile}
        onLoggedOut={onLoggedOut}
      />
    </>
  )
}

export default HomePage
