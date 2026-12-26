import { RecordForm } from "@/components/admin/record-form";
import { PageTitle } from "@/components/admin/ui";
import { fieldValue, settingsGroups } from "@/lib/admin/fields";
import { requireAdmin } from "@/lib/auth";
import { adminStore, withDefaults } from "@/lib/store";
import { saveSettings } from "../../actions";

export default async function SettingsPage() {
  await requireAdmin();
  const settings = withDefaults((await (await adminStore()).get("settings", "site"))?.data);
  const values = Object.fromEntries(settingsGroups.flatMap((g) => g.fields).map((f) => [f.path, fieldValue(settings, f)]));
  return (
    <>
      <PageTitle title="기본 정보" />
      <RecordForm action={saveSettings} groups={settingsGroups} values={values} />
    </>
  );
}
