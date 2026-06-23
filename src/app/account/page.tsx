import { UserProfile } from '@clerk/nextjs'

export default function AccountPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-neutral-50">
      <UserProfile routing="path" path="/account" />
    </div>
  )
}