import { useState } from 'react'
import type { CsrfToken } from './api'
import ComposeForm from './ComposeForm'
import HomeTimeline from './HomeTimeline'

type Props = {
  csrf: CsrfToken
  onLoggedOut: () => void
}

function HomePage({ csrf, onLoggedOut }: Props) {
  const [posted, setPosted] = useState(0)

  return (
    <>
      <h2 className="page-title">Home</h2>
      <ComposeForm
        csrf={csrf}
        onLoggedOut={onLoggedOut}
        onPosted={() => setPosted((count) => count + 1)}
      />
      <HomeTimeline key={posted} onLoggedOut={onLoggedOut} />
    </>
  )
}

export default HomePage
