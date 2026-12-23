export type CsrfToken = {
  token: string
  headerName: string
  parameterName: string
}

export type CsrfResult =
  | { kind: 'loggedIn'; csrf: CsrfToken }
  | { kind: 'loggedOut' }

export async function fetchCsrf(): Promise<CsrfResult> {
  const response = await fetch('/csrf', { redirect: 'manual' })
  if (response.type === 'opaqueredirect' || response.status === 401) {
    return { kind: 'loggedOut' }
  }
  if (!response.ok) {
    throw new Error(`GET /csrf answered ${response.status}`)
  }
  const csrf: CsrfToken = await response.json()
  return { kind: 'loggedIn', csrf }
}

export type PostResult =
  | { kind: 'created'; location: string }
  | { kind: 'blank' }
  | { kind: 'loggedOut' }

export async function postNote(csrf: CsrfToken, content: string): Promise<PostResult> {
  const response = await fetch('/notes', {
    method: 'POST',
    redirect: 'manual',
    headers: {
      'Content-Type': 'application/json',
      [csrf.headerName]: csrf.token,
    },
    body: JSON.stringify({ content }),
  })
  if (response.type === 'opaqueredirect' || response.status === 401 ||
    response.status === 403) {
    return { kind: 'loggedOut' }
  }
  if (response.status === 400) {
    return { kind: 'blank' }
  }
  if (response.status !== 201) {
    throw new Error(`POST /notes answered ${response.status}`)
  }
  const location = response.headers.get('Location')
  if (location === null) {
    throw new Error('POST /notes answered 201 without a Location')
  }
  return { kind: 'created', location }
}

export type PageResult<T> =
  | { kind: 'page'; items: T[]; next: string | null }
  | { kind: 'loggedOut' }

export type Author = {
  acct: string
  name: string | null
  avatarUrl: string | null
}

export type Note = {
  id: string
  content: string
  published: string
  url: string
  likeCount: number
}

export async function fetchNotes(cursor: string | null): Promise<PageResult<Note>> {
  const query = cursor === null ? '' : `?${new URLSearchParams({ cursor })}`
  const response = await fetch(`/notes${query}`, { redirect: 'manual' })
  if (response.type === 'opaqueredirect' || response.status === 401) {
    return { kind: 'loggedOut' }
  }
  if (!response.ok) {
    throw new Error(`GET /notes answered ${response.status}`)
  }
  const page: { notes: Note[]; next: string | null } = await response.json()
  return { kind: 'page', items: page.notes, next: page.next }
}

export type Profile = {
  username: string
  acct: string
  avatarUrl: string | null
}

export type ProfileResult =
  | { kind: 'profile'; profile: Profile }
  | { kind: 'loggedOut' }

export async function fetchProfile(): Promise<ProfileResult> {
  const response = await fetch('/profile', { redirect: 'manual' })
  if (response.type === 'opaqueredirect' || response.status === 401) {
    return { kind: 'loggedOut' }
  }
  if (!response.ok) {
    throw new Error(`GET /profile answered ${response.status}`)
  }
  const profile: Profile = await response.json()
  return { kind: 'profile', profile }
}

export type UploadAvatarResult =
  | { kind: 'uploaded'; url: string }
  | { kind: 'unavailable' }
  | { kind: 'loggedOut' }

export async function uploadAvatar(csrf: CsrfToken, image: Blob): Promise<UploadAvatarResult> {
  const body = new FormData()
  body.append('avatar', image, 'avatar.png')
  const response = await fetch('/profile/avatar', {
    method: 'POST',
    redirect: 'manual',
    headers: {
      [csrf.headerName]: csrf.token,
    },
    body,
  })
  if (response.type === 'opaqueredirect' || response.status === 401 || response.status === 403) {
    return { kind: 'loggedOut' }
  }
  if (response.status === 503) {
    return { kind: 'unavailable' }
  }
  if (response.status !== 200) {
    throw new Error(`POST /profile/avatar answered ${response.status}`)
  }
  const uploaded: { url: string } = await response.json()
  return { kind: 'uploaded', url: uploaded.url }
}

export type FollowState = 'PENDING' | 'ACCEPTED'

export type Account = {
  id: number
  acct: string
  name: string | null
  avatarUrl: string | null
}

export type LookupResult =
  | { kind: 'found'; account: Account; state: FollowState | null }
  | { kind: 'invalid' }
  | { kind: 'notFound' }
  | { kind: 'loggedOut' }

export async function lookupAccount(acct: string): Promise<LookupResult> {
  const response = await fetch(`/accounts/lookup?${new URLSearchParams({ acct })}`, { redirect: 'manual' })
  if (response.type === 'opaqueredirect' || response.status === 401) {
    return { kind: 'loggedOut' }
  }
  if (response.status === 400) {
    return { kind: 'invalid' }
  }
  if (response.status === 404) {
    return { kind: 'notFound' }
  }
  if (!response.ok) {
    throw new Error(`GET /accounts/lookup answered ${response.status}`)
  }
  const found: { account: Account; state: FollowState | null } = await response.json()
  return { kind: 'found', account: found.account, state: found.state }
}

export type FollowResult =
  | { kind: 'followed'; state: FollowState }
  | { kind: 'notFound' }
  | { kind: 'loggedOut' }

export async function followAccount(csrf: CsrfToken, accountId: number): Promise<FollowResult> {
  const response = await fetch(`/following/${accountId}`, {
    method: 'PUT',
    redirect: 'manual',
    headers: {
      [csrf.headerName]: csrf.token,
    },
  })
  if (response.type === 'opaqueredirect' || response.status === 401 || response.status === 403) {
    return { kind: 'loggedOut' }
  }
  if (response.status === 404) {
    return { kind: 'notFound' }
  }
  if (response.status !== 200 && response.status !== 201) {
    throw new Error(`PUT /following/${accountId} answered ${response.status}`)
  }
  const followed : { accountId: number; state: FollowState } = await response.json()
  return { kind: 'followed', state: followed.state }
}

export type UnfollowResult =
  | { kind: 'unfollowed' }
  | { kind: 'notFound' }
  | { kind: 'loggedOut' }

export async function unfollowAccount(csrf: CsrfToken, accountId: number): Promise<UnfollowResult> {
  const response = await fetch(`/following/${accountId}`, {
    method: 'DELETE',
    redirect: 'manual',
    headers: {
      [csrf.headerName]: csrf.token,
    },
  })
  if (response.type === 'opaqueredirect' || response.status === 401 || response.status === 403) {
    return { kind: 'loggedOut' }
  }
  if (response.status === 404) {
    return { kind: 'notFound' }
  }
  if (response.status !== 204) {
    throw new Error(`DELETE /following/${accountId} answered ${response.status}`)
  }
  return { kind: 'unfollowed' }
}

export type FollowedAccount = {
  account: Account
  state: FollowState
}

export async function fetchFollowing(cursor: string | null): Promise<PageResult<FollowedAccount>> {
  const query = cursor === null ? '' : `?${new URLSearchParams({ cursor })}`
  const response = await fetch(`/following${query}`, { redirect: 'manual' })
  if (response.type === 'opaqueredirect' || response.status === 401) {
    return { kind: 'loggedOut' }
  }
  if (!response.ok) {
    throw new Error(`GET /following answered ${response.status}`)
  }
  const page: { following: FollowedAccount[]; next: string | null } = await response.json()
  return { kind: 'page', items: page.following, next: page.next }
}

export type TimelineItem = {
  id: string
  content: string
  summary: string | null
  published: string
  url: string | null
  likeCount: number | null
  author: Author
}

export async function fetchHomeTimeline(cursor: string | null): Promise<PageResult<TimelineItem>> {
  const query = cursor === null ? '' : `?${new URLSearchParams({ cursor })}`
  const response = await fetch(`/timelines/home${query}`, { redirect: 'manual' })
  if (response.type === 'opaqueredirect' || response.status === 401) {
    return { kind: 'loggedOut' }
  }
  if (!response.ok) {
    throw new Error(`GET /timelines/home answered ${response.status}`)
  }
  const page: { items: TimelineItem[]; next: string | null } = await response.json()
  return { kind: 'page', items: page.items, next: page.next }
}
