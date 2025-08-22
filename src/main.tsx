import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import TeamsPage from './pages/Teams'
import TeamDetailPage from './pages/TeamDetail'
import PredictPage from './pages/Predict'
import EventPredictPage from './pages/EventPredict'
import QualificationCalculator from './pages/QualificationCalculator'
import { ThemeProvider } from './contexts/ThemeContext'

const queryClient = new QueryClient()

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout><HomePage /></Layout>,
    errorElement: <Layout><div className="p-6 text-white">Something went wrong!</div></Layout>,
  },
  {
    path: '/teams',
    element: <Layout><TeamsPage /></Layout>,
    errorElement: <Layout><div className="p-6 text-white">Something went wrong!</div></Layout>,
  },
  {
    path: '/teams/:number',
    element: <Layout><TeamDetailPage /></Layout>,
    errorElement: <Layout><div className="p-6 text-white">Something went wrong!</div></Layout>,
  },

  {
    path: '/qualification-calculator',
    element: <Layout><QualificationCalculator /></Layout>,
    errorElement: <Layout><div className="p-6 text-white">Something went wrong!</div></Layout>,
  },
  {
    path: '/predict',
    element: <Layout><PredictPage /></Layout>,
    errorElement: <Layout><div className="p-6 text-white">Something went wrong!</div></Layout>,
  },
  {
    path: '/event-predict',
    element: <Layout><EventPredictPage /></Layout>,
    errorElement: <Layout><div className="p-6 text-white">Something went wrong!</div></Layout>,
  },
  {
    path: '*',
    element: <Layout><HomePage /></Layout>,
    errorElement: <Layout><div className="p-6 text-white">Page not found - redirecting to home</div></Layout>,
  },
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </ThemeProvider>
  </StrictMode>,
)
