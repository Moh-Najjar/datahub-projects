import { Card } from '@/components/Card';
import { InfoSection } from '@/components/InfoSection';
import { ListItem } from '@/components/ListItem';
import { Section } from '@/components/Section';
import { StatusChip } from '@/components/StatusChip';
import { LEAVE_TONE } from '@/features/leave/status';
import type { LeaveRequest } from '@/features/leave/types';
import { useI18n } from '@/i18n/I18nProvider';

/** Everything about one request, for its owner and for approvers. */
export function LeaveRequestDetails({ request }: { request: LeaveRequest }) {
  const { t, pick, format } = useI18n();
  const { startDate, endDate } = request;
  return (
    <>
      <StatusChip label={t.leaveForm.status[request.status]} tone={LEAVE_TONE[request.status]} />
      <InfoSection
        title={pick(request.leaveType.name)}
        rows={[
          { label: t.leaveForm.number, value: request.number, ltr: true },
          { label: t.profile.fields.name, value: pick(request.employeeName) },
          {
            label: t.leaveForm.period,
            value: startDate === endDate ? format.date(startDate) : `${format.date(startDate)} – ${format.date(endDate)}`,
          },
          { label: t.leaveForm.duration, value: t.leave.days(request.days, format.number(request.days)) },
          { label: t.leaveForm.reason, value: request.reason || t.leaveForm.noReason },
          { label: t.leaveForm.attachment, value: request.document?.fileName ?? null },
          ...(request.rejectionReason ? [{ label: t.leaveForm.rejectionReason, value: request.rejectionReason }] : []),
        ]}
      />
      <Section title={t.leaveForm.history}>
        <Card list>
          {request.history.map((entry, index) => (
            <ListItem
              key={`${entry.at}-${entry.action}`}
              divider={index > 0}
              title={t.leaveForm.actions[entry.action]}
              subtitle={entry.by ? pick(entry.by) : t.leaveForm.system}
              meta={[format.date(entry.at), entry.note].filter(Boolean).join(' · ')}
            />
          ))}
        </Card>
      </Section>
    </>
  );
}
