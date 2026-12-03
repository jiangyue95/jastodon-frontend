import { useState, type SubmitEvent } from 'react'
import { useNavigate } from 'react-router'

type Props = {
  initialQuery?: string
}

function SearchForm({ initialQuery = '' }: Props) {
  const [query, setQuery] = useState(initialQuery)
  const navigate = useNavigate()

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = query.trim()
    if (text === '') return
    navigate(`/search?${new URLSearchParams({ q: text })}`)
  }

  return (
    <form role="search" className="search-form" onSubmit={handleSubmit}>
      <input
        type="search"
        aria-label="Search accounts"
        placeholder="Search user@server"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
    </form>
  )
}

export default SearchForm
