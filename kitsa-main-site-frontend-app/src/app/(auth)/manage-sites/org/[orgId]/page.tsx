import { redirect } from "next/navigation";

export default function OrgDefaultPage({
  params,
}: {
  params: { orgId: string };
}) {
  return redirect(`/manage-sites/org/${params.orgId}/information`);
}
