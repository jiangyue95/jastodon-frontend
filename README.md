# Jastodon frontend

The web page for [Jastodon](https://github.com/jiangyue95/jastodon), a single-user, federated server compatible with Mastodon. The page is for the server's owner: it posts notes, changes the avatar, finds and follows accounts on other servers, and shows a home timeline. The [backend README](https://github.com/jiangyue95/jastodon#readme) has a screenshot and explains the server.

Built with React 19, TypeScript, Vite and React Router.

## Pages

- **Home** (`/`): a box to post a note, and the home timeline, which mixes my notes with posts from the accounts I follow.
- **Search** (`/search`): looks up an account by its full handle, `user@server`, and follows or unfollows it.
- **Profile** (`/@yue`): my avatar, which can be changed and cropped here, and my own notes.
- **Following** (`/@yue/following`): the accounts I follow, including requests that haven't been accepted yet.

## Running it locally

You need Node 22 and the backend running on port 8080 (see the [backend README](https://github.com/jiangyue95/jastodon#running-it-locally)).

```bash
npm ci
npm run dev
```

Open http://localhost:5173. The dev server forwards the API paths to port 8080, so the page and the API share one origin, as they do in production. Login ends on port 8080, which has no page in development (a `404`); go back to port 5173 and you are logged in.

`npm run lint` and `npm run build` are what CI runs. `build` type-checks first, which `lint` doesn't do.

## Design decisions

**Same origin, no tokens in the browser.** The page and the API are served from the same domain. Login is a session cookie set by the backend, and every request that changes something carries a CSRF token from `/csrf`, so there is no CORS and nothing is kept in `localStorage`. Requests use `redirect: 'manual'`: an expired session shows the login link instead of failing as a network error. ([#3](https://github.com/jiangyue95/jastodon-frontend/pull/3))

**One place inserts HTML.** Posts from other servers are HTML that the backend sanitises before sending it. The page inserts it in exactly one component, the home timeline; every other text, my own notes included, is rendered as text. Behind that, the page has a Content-Security-Policy without inline scripts or styles ([jiangyue95/jastodon#92](https://github.com/jiangyue95/jastodon/pull/92)). The avatar cropper used to inject a `<style>` element, so it now loads its stylesheet instead. ([#18](https://github.com/jiangyue95/jastodon-frontend/pull/18), [#20](https://github.com/jiangyue95/jastodon-frontend/pull/20))

**A static build behind Caddy.** In production, the backend's Caddy serves the built `dist/` folder, and only the page paths listed in its `Caddyfile` reach `index.html`; everything else goes to the API. Vite's `base` and those paths belong together: change one without the other and `index.html` loads without its script. ([#9](https://github.com/jiangyue95/jastodon-frontend/pull/9), [jiangyue95/jastodon#53](https://github.com/jiangyue95/jastodon/pull/53))

**The avatar is cropped in the browser.** The owner drags and zooms over the photo (`react-easy-crop`), and the page draws the chosen square onto a canvas and exports a 400x400 PNG. The backend doesn't trust that: it checks the format from the bytes and the size from the header, then decodes and re-encodes the image. ([#12](https://github.com/jiangyue95/jastodon-frontend/pull/12), [#13](https://github.com/jiangyue95/jastodon-frontend/pull/13))

## Limitations

- There are no tests yet; CI only lints and type-checks.
- New posts from other servers appear only after a reload.
- Only Chromium-based browsers were used for checking, and narrow screens were checked for the earlier pages only.
