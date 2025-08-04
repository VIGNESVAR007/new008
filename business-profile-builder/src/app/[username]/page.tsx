import { ProfilePage } from '@/components/profile-page'

interface ProfileParams {
  params: {
    username: string
  }
}

export default function ProfileRoute({ params }: ProfileParams) {
  return <ProfilePage username={params.username} />
}