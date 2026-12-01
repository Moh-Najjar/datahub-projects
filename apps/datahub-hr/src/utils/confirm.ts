import { Alert } from 'react-native';

export interface Confirmation {
  title: string;
  message: string;
  confirm: string;
  cancel: string;
  destructive?: boolean;
}

/** Asks before an important action with the platform's own dialog. */
export function confirmAction({ title, message, confirm, cancel, destructive }: Confirmation, onConfirm: () => void): void {
  Alert.alert(title, message, [
    { text: cancel, style: 'cancel' },
    { text: confirm, style: destructive ? 'destructive' : 'default', onPress: onConfirm },
  ]);
}
