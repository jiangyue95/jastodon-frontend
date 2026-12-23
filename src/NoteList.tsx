import { fetchNotes, type Author, type Profile } from './api'
import { useNow } from './useNow'
import { usePagedList } from './usePagedList'
import Post from './Post'

type Props = {
  profile: Profile
  onLoggedOut: () => void
}

function NoteList({ profile, onLoggedOut }: Props) {
  const now = useNow()
  const { state, loadMore } = usePagedList(fetchNotes, onLoggedOut)
  const author: Author = { acct: profile.acct, name: profile.username, avatarUrl: profile.avatarUrl }

  if (state.kind === 'loading') return <p>Loading notes...</p>
  if (state.kind === 'error') return <p>Something went wrong: {state.message}</p>
  if (state.items.length === 0) return <p>No notes yet.</p>

  return (
    <section aria-label="Your notes">
      <ul className="notes">
        {state.items.map((note) => (
          <li key={note.id}>
            <Post
              author={author}
              published={note.published}
              url={null}
              likeCount={note.likeCount}
              summary={null}
              now={now}
            >
              <p className="note-content">{note.content}</p>
            </Post>
          </li>
        ))}
      </ul>
      {state.next !== null && (
        <button type="button" onClick={loadMore} disabled={state.loadingMore}>
          Load more
        </button>
      )}
    </section>
  )
}

export default NoteList
