import React, { useState, useEffect } from 'react';

export default function Countdown({ active, onComplete }) {
  const [step, setStep] = useState(null);

  useEffect(() => {
    if (!active) {
      setStep(null);
      return;
    }

    // Initialize countdown
    setStep(3);

    const timer2 = setTimeout(() => setStep(2), 1000);
    const timer1 = setTimeout(() => setStep(1), 2000);
    const timerSmile = setTimeout(() => setStep('Smile! 🙂'), 3000);
    const timerCapture = setTimeout(() => {
      setStep(null);
      onComplete(); // Trigger capture callback
    }, 3800);

    return () => {
      clearTimeout(timer2);
      clearTimeout(timer1);
      clearTimeout(timerSmile);
      clearTimeout(timerCapture);
    };
  }, [active, onComplete]);

  if (!active || step === null) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-canvas/80 backdrop-blur-md select-none pointer-events-none transition-all">
      {/* Outer Pulse Light */}
      <div className="absolute inset-0 border-[6px] border-accent-cyan/20 animate-pulse pointer-events-none" />

      {/* Countdown Card */}
      <div className="text-center transform transition-transform animate-bounce">
        <span className="block text-xs font-semibold uppercase tracking-widest text-ink-muted mb-4">
          Synchronizing Capture
        </span>
        <h1 className="text-9xl font-black text-accent-cyan tracking-tight transition-all duration-300 drop-shadow-[0_0_35px_rgba(20,198,203,0.3)]">
          {step}
        </h1>
      </div>
    </div>
  );
}
