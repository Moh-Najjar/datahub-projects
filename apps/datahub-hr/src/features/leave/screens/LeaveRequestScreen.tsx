import { useLocalSearchParams } from 'expo-router';
import { Button } from '@/components/Button';
import { Notice } from '@/components/Notice';
import { QueryBoundary } from '@/components/QueryBoundary';
import { Screen } from '@/components/Screen';
import { LeaveRequestDetails } from '@/features/leave/components/LeaveRequestDetails';
import { useCancelLeaveRequest, useMyLeaveRequest } from '@/features/leave/useLeave';
import { errorText } from '@/i18n/errorText';
import { useI18n } from '@/i18n/I18nProvider';
import { confirmAction } from '@/utils/confirm';

export function LeaveRequestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const request = useMyLeaveRequest(id);
  const cancel = useCancelLeaveRequest();
  const ask = () =>
    confirmAction(
      {
        title: t.leaveForm.cancelTitle,
        message: t.leaveForm.cancelMessage,
        confirm: t.leaveForm.cancel,
        cancel: t.punch.keep,
        destructive: true,
      },
      () => cancel.mutate(id),
    );
  return (
    <Screen detail title={t.leaveForm.details}>
      <QueryBoundary query={request} loadingLines={6}>
        {(data) => (
          <>
            <LeaveRequestDetails request={data} />
            {cancel.isSuccess ? <Notice tone="success" message={t.leaveForm.cancelled} /> : null}
            {cancel.isError ? <Notice tone="error" message={errorText(cancel.error, t)} /> : null}
            {data.can.cancel ? <Button variant="danger" label={t.leaveForm.cancel} disabled={cancel.isPending} onPress={ask} /> : null}
          </>
        )}
      </QueryBoundary>
    </Screen>
  );
}
