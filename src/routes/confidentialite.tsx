import { createFileRoute } from '@tanstack/react-router'
import Confidentialite from '../components/legal/Confidentialite'

export const Route = createFileRoute('/confidentialite')({
  component: Confidentialite,
})
