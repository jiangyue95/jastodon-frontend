import { Link } from 'react-router'
import { fetchHomeTimeline } from './api'
import { useNow } from './useNow'
import { usePagedList } from './usePagedList'
import Post from './Post'

type Props = {
  onLoggedOut: () => void
}

function HomeTimeline({ onLoggedOut }: Props) {
  const now = useNow()
  const { state, loadMore } = usePagedList(fetchHomeTimeline, onLoggedOut)

  if (state.kind === 'loading') return <p>Loading timeline...</p>
  if (state.kind === 'error') return <p>Something went wrong: {state.message}</p>
  if (state.items.length === 0) {
    return (
      <p>
        Your home timeline is empty. <Link to="/search">Find accounts to follow</Link>
      </p>
    )
  }

  return (
    <section aria-label="Home timeline">
      <ul className="notes">
        {state.items.map((item) => (
          <li key={item.id}>
            <Post
              author={item.author}
              published={item.published}
              url={item.url}
              likeCount={item.likeCount}
              summary={item.summary}
              now={now}
            >
              <div
                className="note-html"
                dangerouslySetInnerHTML={{ __html: item.content }}
              />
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

export default HomeTimeline
