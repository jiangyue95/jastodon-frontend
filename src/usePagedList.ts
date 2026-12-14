import { useEffect, useEffectEvent, useState } from 'react'
import type { PageResult } from './api'

export type PagedListState<T> =
  | { kind: 'loading' }
  | { kind: 'loaded'; items: T[]; next: string | null; loadingMore: boolean }
  | { kind: 'error'; message: string }

export function usePagedList<T>(
  fetchPage: (cursor: string | null) => Promise<PageResult<T>>,
  onLoggedOut: () => void,
) {
  const [state, setState] = useState<PagedListState<T>>({ kind: 'loading' })
  const fetchFirstPage = useEffectEvent(() => fetchPage(null))
  const handleLoggedOut = useEffectEvent(onLoggedOut)

  useEffect(() => {
    let ignore = false
    fetchFirstPage()
      .then((result) => {
        if (ignore) return
        if (result.kind === 'loggedOut') {
          handleLoggedOut()
        } else {
          setState({ kind: 'loaded', items: result.items, next: result.next, loadingMore: false })
        }
      })
      .catch((error: unknown) => {
        if (ignore) return
        setState({ kind: 'error', message: String(error) })
      })
    return () => {
      ignore = true
    }
  }, [])

  async function loadMore() {
    if (state.kind !== 'loaded' || state.next === null) return
    setState({ ...state, loadingMore: true })
    try {
      const result = await fetchPage(state.next)
      if (result.kind === 'loggedOut') {
        onLoggedOut()
        return
      }
      setState({
        kind: 'loaded',
        items: [...state.items, ...result.items],
        next: result.next,
        loadingMore: false,
      })
    } catch (error: unknown) {
      setState({ kind: 'error', message: String(error) })
    }
  }

  return { state, loadMore }
}
