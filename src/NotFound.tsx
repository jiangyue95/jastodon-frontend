import { Link } from 'react-router'

function NotFound() {
  return (
    <>
      <h2>Page not found</h2>
      <p>
        <Link to="/">Back to Home</Link>
      </p>
    </>
  )
}

export default NotFound
