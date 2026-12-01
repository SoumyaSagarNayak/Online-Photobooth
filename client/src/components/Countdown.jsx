import { useState, useEffect, useRef } from 'react';

export default function Countdown({ active, onComplete }) {
  const [step, setStep] = useState(null);
  const [flash, setFlash] = useState(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!active) {
      return;
    }

    const timerStart = setTimeout(() => {
      setStep(3);
      setFlash(false);
    }, 0);
    const timer2 = setTimeout(() => setStep(2), 1000);
    const timer1 = setTimeout(() => setStep(1), 2000);
    const timerSmile = setTimeout(() => setStep('SMILE'), 3000);
    const timerFlash = setTimeout(() => setFlash(true), 3600);
    const timerCapture = setTimeout(() => {
      setStep(null);
      setFlash(false);
      onCompleteRef.current?.();
    }, 3850);

    return () => {
      clearTimeout(timerStart);
      clearTimeout(timer2);
      clearTimeout(timer1);
      clearTimeout(timerSmile);
      clearTimeout(timerFlash);
      clearTimeout(timerCapture);
      setStep(null);
      setFlash(false);
    };
  }, [active]);

  if (!active || step === null) return null;

  const isSmile = step === 'SMILE';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/75 backdrop-blur-md select-none pointer-events-none">
      {/* Shutter flash on capture */}
      {flash && (
        <div className="fixed inset-0 bg-white/85 transition-opacity duration-150" />
      )}

      {/* Minimalist Shutter Ring */}
      <div
        key={step}
        className="relative flex flex-col items-center justify-center animate-shutter-pop"
      >
        <div className="w-44 h-44 sm:w-52 sm:h-52 rounded-full border border-white/15 bg-surface-1/80 backdrop-blur-xl flex flex-col items-center justify-center shadow-[0_0_80px_rgba(34,211,238,0.2)]">
          <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-ink-muted mb-1">
            {isSmile ? 'Capture' : 'Get Ready'}
          </span>
          <span
            className={`font-bold tracking-tight text-accent-cyan ${
              isSmile ? 'text-3xl sm:text-4xl tracking-widest' : 'text-7xl sm:text-8xl font-mono'
            }`}
          >
            {step}
          </span>
        </div>
      </div>
    </div>
  );
}
