import { usePreventRemove } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert } from 'react-native';

export function useDiscardSession(unsaved: boolean, busy = false) {
  const [leaving, setLeaving] = useState(false);
  const confirming = useRef(false);

  const disablePrevention = usePreventRemove((unsaved || busy) && !leaving, ({ repeat }) => {
    if (confirming.current) return;
    confirming.current = true;
    const close = () => { confirming.current = false; };

    if (busy) {
      Alert.alert('Finishing your strip', 'Wait for the current action to finish.', [{ text: 'OK', onPress: close }]);
      return;
    }

    Alert.alert('Discard this session?', 'Your unsaved photos and edits will be lost.', [
      { text: 'Keep editing', style: 'cancel', onPress: close },
      {
        text: 'Discard',
        style: 'destructive',
        onPress: () => {
          close();
          setLeaving(true);
          repeat();
        },
      },
    ], { cancelable: true, onDismiss: close });
  });

  return function continueSession(navigate: () => void) {
    setLeaving(true);
    disablePrevention();
    navigate();
  };
}
