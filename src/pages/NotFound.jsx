import { Compass } from 'lucide-react'
import EmptyState from '../components/ui/EmptyState'
import Button from '../components/ui/Button'

export default function NotFound() {
  return (
    <div className="page-container pt-16">
      <EmptyState
        icon={Compass}
        tone="peach"
        title="This page wandered off"
        description="We couldn’t find what you were looking for. Let’s get you back to the stories."
        action={<Button to="/">Back home</Button>}
      />
    </div>
  )
}
