import { BrowserRouter, useRoutes } from 'react-router-dom'
import { Providers } from './providers'
import { routes } from './routes'

function Pages() {
  return useRoutes(routes)
}

export function App() {
  return (
    <Providers>
      <BrowserRouter>
        <Pages />
      </BrowserRouter>
    </Providers>
  )
}
