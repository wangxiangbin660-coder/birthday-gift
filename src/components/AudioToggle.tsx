import { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

export default function AudioToggle() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    audioRef.current = new Audio(
      'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=ambient-piano-amp-strings-10711.mp3'
    );
    audioRef.current.loop   = true;
    audioRef.current.volume = 0.45;

    const audio = audioRef.current;
    const onPlay  = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    audio.addEventListener('play',  onPlay);
    audio.addEventListener('pause', onPause);

    return () => {
      audio.removeEventListener('play',  onPlay);
      audio.removeEventListener('pause', onPause);
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  const toggle = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(() => setIsPlaying(false));
    }
  };

  return (
    <button
      onClick={toggle}
      className={`fixed top-5 right-5 z-50 p-2.5 rounded-full border cursor-pointer transition-all duration-300 backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/50 ${
        isPlaying
          ? 'bg-blue-900/20 border-blue-600/35 text-blue-300/80 hover:text-blue-200 hover:bg-blue-900/30 audio-playing'
          : 'bg-white/5 border-white/12 text-white/35 hover:text-white/65 hover:bg-white/10'
      }`}
      aria-label={isPlaying ? '关闭音乐' : '开启音乐'}
      title={isPlaying ? '关闭音乐' : '开启背景音乐'}
    >
      {isPlaying
        ? <Volume2 size={18} strokeWidth={1.5} />
        : <VolumeX  size={18} strokeWidth={1.5} />
      }
    </button>
  );
}
