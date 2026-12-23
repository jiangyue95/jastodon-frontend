import type { ReactNode } from 'react'
import type { Author } from './api'
import Avatar from './Avatar'
import { formatRelativeTime } from './relativeTime'

type Props = {
  author: Author
  published: string
  url: string | null
  likeCount: number | null
  summary: string | null
  now: number
  children: ReactNode
}

function displayName(author: Author): string {
  return author.name ?? author.acct.split('@')[0]
}

function Post({ author, published, url, likeCount, summary, now, children }: Props) {
  const time = (
    <time
      dateTime={published}
      title={new Date(published).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })}
    >
      {formatRelativeTime(published, now)}
    </time>
  )

  return (
    <article className="note">
      <Avatar key={author.avatarUrl} url={author.avatarUrl} size={40} alt="" />
      <div className="note-body">
        <div className="note-header">
          <span className="note-name">{displayName(author)}</span>
          <span className="note-handle">@{author.acct}</span>
          <span aria-hidden="true">·</span>
          {url !== null && url.startsWith('https://') ? (
            <a href={url} target="_blank" rel="noopener noreferrer">
              {time}
            </a>
          ) : (
            time
          )}
        </div>
        {summary !== null ? (
          <details>
            <summary>{summary}</summary>
            {children}
          </details>
        ) : (
          children
        )}
        {likeCount !== null && likeCount > 0 && (
          <p className="note-likes">{likeCount === 1 ? '1 like' : `${likeCount} likes`}</p>
        )}
      </div>
    </article>
  )
}

export default Post
