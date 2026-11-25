'use client';

import { useCallback, useEffect, useRef } from 'react';

const MESSAGE_SOUND_URL = '/sounds/message.mp3';

/**
 * Returns a function that plays the incoming-message notification sound.
 * Each message ID plays at most once, so duplicate socket events stay silent.
 * The caller decides whether a message is incoming (not sent by the current user).
 */
export function useMessageSound() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const audio = new Audio(MESSAGE_SOUND_URL);
    audio.preload = 'auto';
    audio.volume = 0.5;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  return useCallback((messageId: string) => {
    if (playedIdsRef.current.has(messageId)) return;
    playedIdsRef.current.add(messageId);

    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = 0;
    audio.play().catch(() => {
      // Browsers block audio until the user has interacted with the page.
    });
  }, []);
}
