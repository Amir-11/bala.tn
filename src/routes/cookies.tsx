import { createFileRoute } from '@tanstack/react-router'
import Cookies from '../components/legal/Cookies'

export const Route = createFileRoute('/cookies')({
  component: Cookies,
})
