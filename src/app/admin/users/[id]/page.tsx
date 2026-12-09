import { UserProfilePage } from '../../../../views/admin/UserProfilePage';

export default async function AdminUserProfileRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <UserProfilePage userId={id} />;
}
