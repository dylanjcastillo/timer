"use client";

import { useState, useEffect, useRef } from "react";

export default function Timer() {
  const [workSeconds, setWorkSeconds] = useState(30);
  const [restSeconds, setRestSeconds] = useState(60);
  const [rounds, setRounds] = useState(5);
  const [currentRound, setCurrentRound] = useState(1);
  const [isWorking, setIsWorking] = useState(true);
  const [timeLeft, setTimeLeft] = useState(workSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioContext = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handlePhaseComplete();
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft]);

  useEffect(() => {
    if (typeof window !== "undefined" && !audioContext.current) {
      audioContext.current = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
    }
  }, []);

  const playSound = (frequency: number, duration: number) => {
    if (!soundEnabled || !audioContext.current) return;

    const oscillator = audioContext.current.createOscillator();
    const gainNode = audioContext.current.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.current.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = "sine";

    gainNode.gain.setValueAtTime(0.1, audioContext.current.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.current.currentTime + duration
    );

    oscillator.start(audioContext.current.currentTime);
    oscillator.stop(audioContext.current.currentTime + duration);
  };

  const handlePhaseComplete = () => {
    if (isWorking) {
      playSound(440, 0.2);
      setIsWorking(false);
      setTimeLeft(restSeconds);
    } else {
      if (currentRound < rounds) {
        playSound(440, 0.2);
        setCurrentRound((prev) => prev + 1);
        setIsWorking(true);
        setTimeLeft(workSeconds);
      } else {
        playSound(523, 0.3);
        setTimeout(() => {
          handleReset();
        }, 1000);
      }
    }
  };

  const handleStart = () => {
    playSound(523, 0.15);
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsWorking(true);
    setCurrentRound(1);
    setTimeLeft(workSeconds);
  };

  const handleWorkSecondsChange = (value: number) => {
    setWorkSeconds(value);
    if (isWorking && !isRunning) {
      setTimeLeft(value);
    }
  };

  const handleRestSecondsChange = (value: number) => {
    setRestSeconds(value);
    if (!isWorking && !isRunning) {
      setTimeLeft(value);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const progress = isWorking
    ? ((workSeconds - timeLeft) / workSeconds) * 100
    : ((restSeconds - timeLeft) / restSeconds) * 100;

  return (
    <div className="w-full max-w-md mx-auto space-y-12">
      <div className="text-center">
        <h1 className="text-xl font-light text-gray-600 dark:text-gray-400 mb-2">
          Timer
        </h1>

        <div className="relative mx-auto w-64 h-64 mb-6">
          <svg className="w-full h-full transform -rotate-90 absolute inset-0">
            <circle
              cx="128"
              cy="128"
              r="118"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              className="text-gray-200 dark:text-gray-800"
            />
            <circle
              cx="128"
              cy="128"
              r="118"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              className={`transition-all duration-300 ${
                isWorking ? "text-gray-900 dark:text-gray-100" : "text-gray-500"
              }`}
              strokeDasharray={`${2 * Math.PI * 118}`}
              strokeDashoffset={`${2 * Math.PI * 118 * (1 - progress / 100)}`}
              strokeLinecap="round"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div
              className={`text-5xl font-light tabular-nums tracking-tight transition-number ${
                isWorking && timeLeft <= 5
                  ? "text-gray-500"
                  : "text-gray-900 dark:text-gray-100"
              }`}
            >
              {formatTime(timeLeft)}
            </div>
            <div className="text-xs text-gray-500 mt-2 uppercase tracking-widest font-medium">
              {isWorking ? "Task" : "Recover"}
            </div>
            <div className="text-xs text-gray-400 mt-1">
              {currentRound} / {rounds}
            </div>
          </div>
        </div>

        <div className="flex justify-center gap-3">
          {!isRunning ? (
            <button
              onClick={handleStart}
              className="px-8 py-3 text-sm font-medium rounded-full bg-gray-900 text-white hover:bg-gray-800 transition-colors dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-200"
            >
              Start
            </button>
          ) : (
            <button
              onClick={handlePause}
              className="px-8 py-3 text-sm font-medium rounded-full bg-gray-900 text-white hover:bg-gray-800 transition-colors dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-200"
            >
              Pause
            </button>
          )}
          <button
            onClick={handleReset}
            className="px-8 py-3 text-sm font-medium rounded-full border border-gray-300 hover:bg-gray-100 transition-colors dark:border-gray-700 dark:hover:bg-gray-800"
          >
            Reset
          </button>
        </div>

        <button
          onClick={() => setShowSettings(!showSettings)}
          className="text-xs text-gray-500 hover:text-gray-700 transition-colors dark:hover:text-gray-300 mt-4"
        >
          {showSettings ? "Hide Settings" : "Settings"}
        </button>

        {showSettings && (
          <div className="pt-8 space-y-6 border-t border-gray-200 dark:border-gray-800">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="block text-xs text-gray-500 uppercase tracking-wider font-medium">
                  Task
                </label>
                <input
                  type="number"
                  min="1"
                  value={workSeconds}
                  onChange={(e) =>
                    handleWorkSecondsChange(parseInt(e.target.value) || 1)
                  }
                  disabled={isRunning}
                  className="w-full px-3 py-2 text-center bg-transparent border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400 disabled:opacity-50 dark:border-gray-700 dark:focus:ring-gray-500"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs text-gray-500 uppercase tracking-wider font-medium">
                  Recover
                </label>
                <input
                  type="number"
                  min="1"
                  value={restSeconds}
                  onChange={(e) =>
                    handleRestSecondsChange(parseInt(e.target.value) || 1)
                  }
                  disabled={isRunning}
                  className="w-full px-3 py-2 text-center bg-transparent border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400 disabled:opacity-50 dark:border-gray-700 dark:focus:ring-gray-500"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-xs text-gray-500 uppercase tracking-wider font-medium">
                  Rounds
                </label>
                <input
                  type="number"
                  min="1"
                  value={rounds}
                  onChange={(e) => setRounds(parseInt(e.target.value) || 1)}
                  disabled={isRunning}
                  className="w-full px-3 py-2 text-center bg-transparent border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-gray-400 disabled:opacity-50 dark:border-gray-700 dark:focus:ring-gray-500"
                />
              </div>
            </div>

            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="text-xs text-gray-500 hover:text-gray-700 transition-colors dark:hover:text-gray-300"
            >
              Sound: {soundEnabled ? "On" : "Off"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
