import { createFileRoute } from '@tanstack/react-router'
import Conditions from '../components/legal/Conditions'

export const Route = createFileRoute('/conditions')({
  component: Conditions,
})
