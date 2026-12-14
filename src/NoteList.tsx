import { fetchNotes, type Profile } from './api'
import { formatRelativeTime } from './relativeTime'
import { useNow } from './useNow'
import { usePagedList } from './usePagedList'
import Avatar from './Avatar'

type Props = {
  profile: Profile
  onLoggedOut: () => void
}

function NoteList({ profile, onLoggedOut }: Props) {
  const now = useNow()
  const { state, loadMore } = usePagedList(fetchNotes, onLoggedOut)

  if (state.kind === 'loading') return <p>Loading notes...</p>
  if (state.kind === 'error') return <p>Something went wrong: {state.message}</p>
  if (state.items.length === 0) return <p>No notes yet.</p>

  return (
    <section aria-label="Your notes">
      <ul className="notes">
        {state.items.map((note) => (
          <li key={note.id} className="note">
            <Avatar key={profile.avatarUrl} url={profile.avatarUrl} size={40} alt="" />
            <div className="note-body">
              <div className="note-header">
                <span className="note-name">{profile.username}</span>
                <span className="note-handle">@{profile.acct}</span>
                <span aria-hidden="true">·</span>
                <time
                  dateTime={note.published}
                  title={new Date(note.published).toLocaleString(undefined, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                >
                  {formatRelativeTime(note.published, now)}
                </time>
              </div>
              <p className="note-content">{note.content}</p>
            </div>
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
