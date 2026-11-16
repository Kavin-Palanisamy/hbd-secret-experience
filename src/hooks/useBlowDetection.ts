import { useState, useCallback, useEffect, useRef } from 'react';
import { MicBlowDetector } from '../utils/micDetection';

export function useBlowDetection(onBlowDetected?: () => void) {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const detectorRef = useRef<MicBlowDetector | null>(null);

  const startListening = useCallback(async () => {
    setErrorMessage(null);
    if (!detectorRef.current) {
      detectorRef.current = new MicBlowDetector();
    }

    const result = await detectorRef.current.startListening(
      () => {
        setIsListening(true);
        setHasPermission(true);
      },
      () => {
        setIsListening(false);
        if (onBlowDetected) onBlowDetected();
      },
      (err) => {
        setIsListening(false);
        setHasPermission(false);
        setErrorMessage(err);
      }
    );

    if (!result.success) {
      setIsListening(false);
      setHasPermission(false);
      setErrorMessage(result.error || 'Microphone unavailable or permission denied.');
    }
  }, [onBlowDetected]);

  const stopListening = useCallback(() => {
    if (detectorRef.current) {
      detectorRef.current.stopListening();
    }
    setIsListening(false);
  }, []);

  useEffect(() => {
    return () => {
      if (detectorRef.current) {
        detectorRef.current.stopListening();
      }
    };
  }, []);

  return {
    isListening,
    hasPermission,
    errorMessage,
    startListening,
    stopListening,
  };
}

