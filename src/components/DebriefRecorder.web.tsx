import { useEffect } from 'react';

export function DebriefRecorder({ onUri }: { onUri: (uri: string | null) => void }) {
  useEffect(() => {
    onUri(null);
  }, [onUri]);
  return null;
}
