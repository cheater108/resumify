import { getApplications } from "@/lib/actions/application.actions";
import ApplicationList from "@/components/dashboard/application/ApplicationList";

export default async function ApplicationsFeed() {
  const applications = await getApplications();
  return <ApplicationList applications={applications} />;
}
