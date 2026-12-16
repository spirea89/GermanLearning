'use client';

import { useEffect, useRef, useState } from 'react';

export function useRestaurantAudio() {
  const [clips, setClips] = useState<Record<string, string>>({});
  const [enabled, setEnabled] = useState(false);
  const [notice, setNotice] = useState('');
  const player = useRef<HTMLAudioElement | null>(null);
  function stop() {
    player.current?.pause();
    player.current = null;
  }
  useEffect(() => {
    const request = new AbortController();
    void fetch('./restaurant-audio/index.json', { signal: request.signal })
      .then(async (response) => {
        if (response.ok)
          setClips((await response.json()) as Record<string, string>);
      })
      .catch(() => undefined);
    return () => {
      request.abort();
      stop();
    };
  }, []);
  function hasClip(line: string) {
    return (
      typeof clips[line] === 'string' &&
      clips[line].startsWith(
        'https://uhdjghwxtangdzktdaqt.supabase.co/storage/v1/object/public/restaurant-audio/',
      )
    );
  }
  function play(...lines: string[]) {
    stop();
    setNotice('');
    const queue = lines.filter(hasClip);
    function next() {
      const line = queue.shift();
      if (!line) return;
      const audio = new Audio(clips[line]);
      player.current = audio;
      audio.onended = () => {
        if (player.current === audio) next();
      };
      audio.onerror = () => {
        if (player.current === audio)
          setNotice('Could not load this recording.');
      };
      void audio.play().catch(() => {
        if (player.current === audio)
          setNotice('Could not play audio. Try Listen again.');
      });
    }
    next();
  }
  return {
    enabled,
    setEnabled,
    ready: Object.keys(clips).length > 0,
    hasClip,
    play,
    stop,
    notice,
  };
}
