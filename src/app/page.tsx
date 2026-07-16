"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  BATTING_TEAMS,
  BOWLING_TEAMS,
  CITIES,
  predictWinProbability,
  PredictionInput,
} from "./model";

// Team Theme Mappings: Name -> Initials, Gradient from, Gradient to, Text color
const TEAM_THEMES: Record<
  string,
  { initials: string; from: string; to: string; text: string; accent: string }
> = {
  "Chennai Super Kings": {
    initials: "CSK",
    from: "from-amber-400",
    to: "to-yellow-500",
    text: "text-amber-950",
    accent: "#FBBF24",
  },
  "Delhi Capitals": {
    initials: "DC",
    from: "from-blue-600",
    to: "to-red-500",
    text: "text-white",
    accent: "#3B82F6",
  },
  "Gujarat Titans": {
    initials: "GT",
    from: "from-slate-800",
    to: "to-amber-500",
    text: "text-slate-100",
    accent: "#64748B",
  },
  "Kolkata Knight Riders": {
    initials: "KKR",
    from: "from-purple-800",
    to: "to-yellow-500",
    text: "text-purple-100",
    accent: "#A855F7",
  },
  "Lucknow Super Giants": {
    initials: "LSG",
    from: "from-cyan-500",
    to: "to-orange-500",
    text: "text-cyan-950",
    accent: "#06B6D4",
  },
  "Mumbai Indians": {
    initials: "MI",
    from: "from-blue-700",
    to: "to-yellow-400",
    text: "text-blue-500",
    accent: "#2563EB",
  },
  "Punjab Kings": {
    initials: "PBKS",
    from: "from-red-600",
    to: "to-slate-300",
    text: "text-red-100",
    accent: "#EF4444",
  },
  "Rajasthan Royals": {
    initials: "RR",
    from: "from-pink-500",
    to: "to-blue-600",
    text: "text-pink-100",
    accent: "#EC4899",
  },
  "Royal Challengers Bengaluru": {
    initials: "RCB",
    from: "from-red-700",
    to: "to-neutral-900",
    text: "text-red-100",
    accent: "#DC2626",
  },
  "Sunrisers Hyderabad": {
    initials: "SRH",
    from: "from-orange-500",
    to: "to-neutral-850",
    text: "text-orange-950",
    accent: "#F97316",
  },
};

export default function Home() {
  // 1. Core State
  const [battingTeam, setBattingTeam] = useState<string>("Royal Challengers Bengaluru");
  const [bowlingTeam, setBowlingTeam] = useState<string>("Chennai Super Kings");
  const [city, setCity] = useState<string>("Bengaluru");
  const [targetScore, setTargetScore] = useState<number>(180);
  const [currentScore, setCurrentScore] = useState<number>(130);
  const [oversBowled, setOversBowled] = useState<number>(15.0);
  const [wicketsFallen, setWicketsFallen] = useState<number>(3);

  // Auto-correct team selection to avoid same teams playing
  useEffect(() => {
    if (battingTeam === bowlingTeam) {
      const fallback = BATTING_TEAMS.find((t) => t !== battingTeam);
      if (fallback) {
        setBowlingTeam(fallback);
      }
    }
  }, [battingTeam, bowlingTeam]);

  // Swap Teams helper
  const handleSwapTeams = () => {
    const temp = battingTeam;
    setBattingTeam(bowlingTeam);
    setBowlingTeam(temp);
  };

  // Convert Overs input to balls bowled (e.g. 10.3 -> 63 balls)
  const totalBallsBowled = useMemo(() => {
    const fullOvers = Math.floor(oversBowled);
    const fraction = Math.round((oversBowled % 1) * 10);
    const balls = Math.min(5, fraction);
    return fullOvers * 6 + balls;
  }, [oversBowled]);

  const ballsLeft = Math.max(0, 120 - totalBallsBowled);
  const runsLeft = Math.max(0, targetScore - currentScore);
  const wicketLeft = Math.max(0, 10 - wicketsFallen);

  // Run Rates
  const rr = useMemo(() => {
    if (totalBallsBowled === 0) return 0;
    return Number(((currentScore / totalBallsBowled) * 6).toFixed(2));
  }, [currentScore, totalBallsBowled]);

  const reqRr = useMemo(() => {
    if (ballsLeft <= 0) return runsLeft > 0 ? 99.99 : 0;
    return Number(((runsLeft / ballsLeft) * 6).toFixed(2));
  }, [runsLeft, ballsLeft]);

  // Model Predictions
  const predictions = useMemo(() => {
    if (currentScore >= targetScore) {
      return { battingWinProb: 1.0, bowlingWinProb: 0.0 };
    }
    if (wicketsFallen >= 10) {
      return { battingWinProb: 0.0, bowlingWinProb: 1.0 };
    }
    if (ballsLeft <= 0 && runsLeft > 0) {
      return { battingWinProb: 0.0, bowlingWinProb: 1.0 };
    }

    const inputData: PredictionInput = {
      battingTeam,
      bowlingTeam,
      city,
      runsLeft,
      ballsLeft,
      wicketLeft,
      rr,
      reqRr,
    };

    return predictWinProbability(inputData);
  }, [battingTeam, bowlingTeam, city, runsLeft, ballsLeft, wicketLeft, rr, reqRr, currentScore, targetScore, wicketsFallen]);

  const battingWinPct = Math.round(predictions.battingWinProb * 100);
  const bowlingWinPct = 100 - battingWinPct;

  // UI Helper for Team Badge Rendering
  const renderTeamAvatar = (team: string) => {
    const theme = TEAM_THEMES[team] || { initials: "?", from: "from-gray-500", to: "to-gray-600", text: "text-white" };
    return (
      <div
        className={`flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-gradient-to-br ${theme.from} ${theme.to} ${theme.text} font-bold shadow-md shadow-black/30 text-xs sm:text-sm tracking-wider border border-white/10 shrink-0`}
      >
        {theme.initials}
      </div>
    );
  };

  // Get Custom AI Commentary based on odds
  const getCommentary = () => {
    if (currentScore >= targetScore) return "Match Complete. The batting team has successfully chased down the target!";
    if (wicketsFallen >= 10) return "Match Complete. The chasing side has been bowled out!";
    if (ballsLeft <= 0) return "Match Complete. The defending side wins as the chasing team ran out of deliveries!";

    const prob = predictions.battingWinProb;
    if (prob > 0.90) {
      return `${battingTeam} are absolute favorites here. With ${wicketLeft} wickets left and needing only ${runsLeft} runs off ${ballsLeft} balls, they are cruising to a comfortable win.`;
    } else if (prob > 0.70) {
      return `${battingTeam} are in a highly commanding position. The required rate of ${reqRr} is well within reach, provided they avoid a sudden flurry of wickets.`;
    } else if (prob > 0.55) {
      return `${battingTeam} have the edge. Chasing at a rate of ${reqRr} with ${wicketLeft} wickets in hand makes them favorites, but a few quick dots or a wicket can turn the game.`;
    } else if (prob > 0.45) {
      return `This is on a knife-edge! A classic 50-50 scenario. Every single run, boundary, or dot ball from here will dramatically shift the odds. Who will blink first?`;
    } else if (prob > 0.25) {
      return `${bowlingTeam} have the upper hand. The required run rate is climbing to ${reqRr}, putting immense pressure on the chasing batsmen. A boundary or two is desperately needed.`;
    } else if (prob > 0.05) {
      return `The pendulum has swung heavily towards ${bowlingTeam}. With only ${wicketLeft} wickets in hand and the rate at ${reqRr}, ${battingTeam} will need a historic, miraculous partnership to pull this off.`;
    } else {
      return `Almost over. ${bowlingTeam} have all but sealed the victory. It will take an unprecedented sequence of events for the chasing side to win from this juncture.`;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#08091A] via-[#0E102F] to-[#050614] text-slate-100 flex flex-col font-sans select-none overflow-x-hidden">
      {/* Background Glows */}
      <div className="absolute top-0 left-1/4 w-72 h-72 sm:w-96 sm:h-96 bg-violet-500/15 rounded-full blur-[80px] sm:blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-72 h-72 sm:w-96 sm:h-96 bg-fuchsia-500/10 rounded-full blur-[80px] sm:blur-[100px] pointer-events-none" />

      {/* Header */}
      <header className="border-b border-[#1E2258] bg-[#08091A]/80 backdrop-blur-md sticky top-0 z-50 py-3 sm:py-4 px-4 sm:px-6 md:px-12 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/20 shrink-0">
            <svg className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m11.32 11.32l.707-.707M12 21a9 9 0 100-18 9 9 0 000 18z"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-base sm:text-xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              IPL Win Predictor <span className="text-violet-400 text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-violet-500/10 border border-violet-500/20 ml-1.5 inline-block align-middle">AI Model</span>
            </h1>
            <p className="text-[8px] sm:text-[10px] text-slate-500 uppercase tracking-widest font-semibold mt-0.5">Machine Learning Powered Analysis</p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2 bg-[#13163A]/60 rounded-full py-1.5 px-3.5 border border-[#1E2258] text-xs text-slate-400">
          <div className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
          Offline Prediction Engine
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 z-10 justify-items-center">
        
        {/* Left Side: Inputs Form (7 Cols) */}
        <section className="w-full max-w-md sm:max-w-xl md:max-w-2xl lg:max-w-none mx-auto lg:col-span-7 flex flex-col gap-6 order-2 lg:order-1 items-stretch">
          
          {/* Card 1: Team Matchup */}
          <div className="bg-[#13163A]/40 border border-[#22276E] rounded-2xl p-4 sm:p-6 backdrop-blur-md shadow-xl shadow-black/25 flex flex-col gap-4 sm:gap-5 w-full">
            <h2 className="text-xs sm:text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <span className="w-1.5 h-3 bg-violet-500 rounded-full" /> Match Setup & Venue
            </h2>

            {/* Teams Picker Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-9 gap-3 sm:gap-4 items-center">
              {/* Batting Team Selection */}
              <div className="sm:col-span-4 flex flex-col gap-1.5">
                <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase">Chasing Team (Batting)</label>
                <div className="relative">
                  <select
                    value={battingTeam}
                    onChange={(e) => setBattingTeam(e.target.value)}
                    className="w-full pl-3 pr-10 py-2.5 sm:py-3 bg-[#07091B] border border-[#1E2258] rounded-xl text-xs sm:text-sm font-medium focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all appearance-none text-slate-100 cursor-pointer"
                  >
                    {BATTING_TEAMS.map((team) => (
                      <option key={team} value={team}>
                        {team}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Swap Button */}
              <div className="sm:col-span-1 flex justify-center py-1 sm:pt-6">
                <button
                  type="button"
                  onClick={handleSwapTeams}
                  className="p-2.5 sm:p-3 bg-[#1E2258] hover:bg-violet-600 border border-[#22276E] hover:border-violet-500 rounded-full text-slate-300 hover:text-white transition-all transform hover:scale-105 active:scale-95 cursor-pointer flex items-center justify-center shadow-lg"
                  title="Swap Teams"
                >
                  <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
                    />
                  </svg>
                </button>
              </div>

              {/* Bowling Team Selection */}
              <div className="sm:col-span-4 flex flex-col gap-1.5">
                <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase">Defending Team (Bowling)</label>
                <div className="relative">
                  <select
                    value={bowlingTeam}
                    onChange={(e) => setBowlingTeam(e.target.value)}
                    className="w-full pl-3 pr-10 py-2.5 sm:py-3 bg-[#07091B] border border-[#1E2258] rounded-xl text-xs sm:text-sm font-medium focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all appearance-none text-slate-100 cursor-pointer"
                  >
                    {BOWLING_TEAMS.filter((team) => team !== battingTeam).map((team) => (
                      <option key={team} value={team}>
                        {team}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                      <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Venue Selector */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase">Host Venue (City)</label>
              <div className="relative">
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full pl-3 pr-10 py-2.5 sm:py-3 bg-[#07091B] border border-[#1E2258] rounded-xl text-xs sm:text-sm font-medium focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all appearance-none text-slate-100 cursor-pointer"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Match Progress & Scores */}
          <div className="bg-[#13163A]/40 border border-[#22276E] rounded-2xl p-4 sm:p-6 backdrop-blur-md shadow-xl shadow-black/25 flex flex-col gap-5 sm:gap-6 w-full">
            <h2 className="text-xs sm:text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <span className="w-1.5 h-3 bg-violet-500 rounded-full" /> Match State
            </h2>

            {/* Scores Setup */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase">Target Score</label>
                <div className="relative flex items-center">
                  <input
                    type="number"
                    min={1}
                    max={400}
                    value={targetScore}
                    onChange={(e) => setTargetScore(Math.max(1, parseInt(e.target.value) || 0))}
                    className="w-full pl-3 pr-10 py-2.5 sm:py-3 bg-[#07091B] border border-[#1E2258] focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all rounded-xl text-xs sm:text-sm text-slate-100 font-semibold"
                  />
                  <span className="absolute right-3 text-slate-500 text-[10px] sm:text-xs font-bold">runs</span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase">Current Score</label>
                <div className="relative flex items-center">
                  <input
                    type="number"
                    min={0}
                    max={targetScore - 1}
                    value={currentScore}
                    onChange={(e) => setCurrentScore(Math.min(targetScore, Math.max(0, parseInt(e.target.value) || 0)))}
                    className="w-full pl-3 pr-10 py-2.5 sm:py-3 bg-[#07091B] border border-[#1E2258] focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all rounded-xl text-xs sm:text-sm text-slate-100 font-semibold"
                  />
                  <span className="absolute right-3 text-slate-500 text-[10px] sm:text-xs font-bold">runs</span>
                </div>
              </div>
            </div>

            {/* Overs Bowled */}
            <div className="flex flex-col gap-2.5 sm:gap-3">
              <div className="flex justify-between items-center">
                <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase">Overs Bowled</label>
                <span className="text-xs sm:text-sm font-bold text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded border border-violet-500/15">
                  {Math.floor(oversBowled)}.{Math.round((oversBowled % 1) * 10)} overs
                  <span className="text-slate-500 text-[9px] sm:text-[10px] ml-1 sm:ml-1.5 font-normal">({totalBallsBowled}b)</span>
                </span>
              </div>
              <div className="relative mt-1">
                <input
                  type="range"
                  min="0.0"
                  max="19.5"
                  step="0.1"
                  value={oversBowled}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    const integer = Math.floor(val);
                    const dec = Math.round((val % 1) * 10);
                    if (dec > 5) {
                      setOversBowled(integer + 0.5);
                    } else {
                      setOversBowled(val);
                    }
                  }}
                  className="w-full accent-violet-500 h-1 bg-[#1E2258] rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-[9px] sm:text-[10px] text-slate-600 font-bold px-1 mt-1">
                  <span>0 OVERS</span>
                  <span className="hidden sm:inline">5 OVERS</span>
                  <span>10 OVERS</span>
                  <span className="hidden sm:inline">15 OVERS</span>
                  <span>20 OVERS</span>
                </div>
              </div>
            </div>

            {/* Wickets Fallen */}
            <div className="flex flex-col gap-2 sm:gap-3">
              <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase">Wickets Fallen</label>
              <div className="flex flex-wrap gap-1.5 sm:gap-2 justify-center sm:justify-start">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setWicketsFallen(w)}
                    className={`h-8 w-8 sm:h-9 sm:w-9 rounded-lg font-bold border transition-all text-xs cursor-pointer flex items-center justify-center shrink-0 ${
                      wicketsFallen === w
                        ? "bg-violet-600 border-violet-500 text-white shadow-md shadow-violet-600/35"
                        : "bg-[#07091B] border-[#1E2258]/80 hover:bg-[#111435] text-slate-400"
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Right Side: Prediction dashboard (5 Cols) */}
        <section className="w-full max-w-md sm:max-w-xl md:max-w-2xl lg:max-w-none mx-auto lg:col-span-5 flex flex-col gap-6 order-1 lg:order-2 items-stretch">
          
          {/* Card: Prediction Gauge */}
          <div className="bg-[#13163A]/40 border border-[#22276E] rounded-2xl sm:rounded-3xl p-4 sm:p-6 md:p-8 backdrop-blur-md shadow-xl shadow-indigo-950/5 flex flex-col items-center justify-between gap-5 sm:gap-6 relative overflow-hidden w-full">
            
            <div className="absolute inset-0 bg-gradient-to-t from-transparent via-transparent to-violet-500/5 pointer-events-none" />

            <div className="w-full flex justify-between items-center z-10 border-b border-[#1E2258] pb-3">
              <h2 className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" /> Real-time Odds Projection
              </h2>
              <span className="text-[8px] sm:text-[10px] font-bold bg-[#1A1C3E] text-slate-400 px-1.5 py-0.5 rounded border border-[#2B2F6E]">
                L-REG MODEL
              </span>
            </div>

            {/* Team Badges Showdown */}
            <div className="w-full flex items-center justify-between gap-2 sm:gap-4 z-10 py-1">
              <div className="flex flex-col items-center gap-1.5 sm:gap-2 flex-1 text-center min-w-0">
                {renderTeamAvatar(battingTeam)}
                <div className="text-[10px] sm:text-xs font-bold text-slate-200 truncate w-full">{battingTeam}</div>
                <div className="text-[8px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-wider">Batting</div>
              </div>

              <div className="text-[10px] sm:text-xs font-bold text-slate-600 italic bg-[#07091B] px-2 py-0.5 sm:py-1 rounded-full border border-[#1E2258] shrink-0">
                VS
              </div>

              <div className="flex flex-col items-center gap-1.5 sm:gap-2 flex-1 text-center min-w-0">
                {renderTeamAvatar(bowlingTeam)}
                <div className="text-[10px] sm:text-xs font-bold text-slate-200 truncate w-full">{bowlingTeam}</div>
                <div className="text-[8px] sm:text-[10px] font-bold text-slate-500 uppercase tracking-wider">Bowling</div>
              </div>
            </div>

            {/* Probability Percentage Split */}
            <div className="w-full z-10 mt-1 flex flex-col gap-2.5 sm:gap-3">
              <div className="flex justify-between items-end">
                <div className="flex flex-col">
                  <span className="text-slate-500 text-[8px] sm:text-[10px] font-extrabold uppercase tracking-wider">CHANCE TO WIN</span>
                  <span className="text-2xl sm:text-4xl font-black text-violet-400 tracking-tight">{battingWinPct}%</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-slate-500 text-[8px] sm:text-[10px] font-extrabold uppercase tracking-wider">DEFENSE CHANCE</span>
                  <span className="text-2xl sm:text-4xl font-black text-slate-300 tracking-tight">{bowlingWinPct}%</span>
                </div>
              </div>

              {/* Progress split bar */}
              <div className="w-full h-3 sm:h-4 bg-[#07091B] border border-[#1E2258] rounded-full overflow-hidden flex shadow-inner">
                <div
                  style={{ width: `${battingWinPct}%` }}
                  className={`h-full bg-gradient-to-r ${TEAM_THEMES[battingTeam]?.from || "from-violet-500"} ${TEAM_THEMES[battingTeam]?.to || "to-fuchsia-600"} transition-all duration-700 ease-out`}
                />
                <div
                  style={{ width: `${bowlingWinPct}%` }}
                  className={`h-full bg-gradient-to-r ${TEAM_THEMES[bowlingTeam]?.from || "from-slate-700"} ${TEAM_THEMES[bowlingTeam]?.to || "to-slate-600"} transition-all duration-700 ease-out`}
                />
              </div>
            </div>

            {/* Key Derivations (Stats board) */}
            <div className="w-full grid grid-cols-2 gap-2.5 sm:gap-3 z-10 mt-1 bg-[#07091B]/80 border border-[#1E2258] p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-inner text-left">
              <div className="flex flex-col gap-0.5 border-r border-[#1E2258] pr-2">
                <span className="text-[8px] sm:text-[9px] font-bold text-slate-500 uppercase tracking-widest">Runs Required</span>
                <span className="text-sm sm:text-lg font-extrabold text-slate-200">{runsLeft} <span className="text-[10px] text-slate-500 font-medium">from {ballsLeft}b</span></span>
              </div>
              <div className="flex flex-col gap-0.5 pl-2">
                <span className="text-[8px] sm:text-[9px] font-bold text-slate-500 uppercase tracking-widest">Required Run Rate</span>
                <span className="text-sm sm:text-lg font-extrabold text-slate-200">
                  {reqRr > 50 ? "N/A" : reqRr.toFixed(2)}
                  <span className="text-[10px] text-slate-500 font-medium ml-0.5">rpo</span>
                </span>
              </div>
              <div className="flex flex-col gap-0.5 border-r border-[#1E2258] pr-2 pt-2 border-t border-[#1E2258]">
                <span className="text-[8px] sm:text-[9px] font-bold text-slate-500 uppercase tracking-widest">Wickets Left</span>
                <span className="text-sm sm:text-lg font-extrabold text-slate-200">{wicketLeft} <span className="text-[10px] text-slate-500 font-medium">wkt</span></span>
              </div>
              <div className="flex flex-col gap-0.5 pl-2 pt-2 border-t border-[#1E2258]">
                <span className="text-[8px] sm:text-[9px] font-bold text-slate-500 uppercase tracking-widest">Current Run Rate</span>
                <span className="text-sm sm:text-lg font-extrabold text-slate-200">
                  {rr.toFixed(2)}
                  <span className="text-[10px] text-slate-500 font-medium ml-0.5">rpo</span>
                </span>
              </div>
            </div>

            {/* AI Live commentary */}
            <div className="w-full z-10 bg-violet-500/5 hover:bg-violet-500/8 border border-violet-500/10 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 transition-all flex flex-col gap-1.5 sm:gap-2 text-left">
              <div className="flex items-center gap-1.5 text-violet-400 text-[10px] sm:text-xs font-bold uppercase tracking-wider">
                <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2.5}
                    d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                AI Commentary & Insights
              </div>
              <p className="text-[10px] sm:text-xs text-slate-300 leading-relaxed font-medium">
                {getCommentary()}
              </p>
            </div>
          </div>
        </section>

        {/* Prediction Legend & Info: Spans full width, order-3 at the very end */}
        <section className="w-full max-w-md sm:max-w-xl md:max-w-2xl lg:max-w-none mx-auto lg:col-span-12 order-3">
          <div className="bg-[#13163A]/40 border border-[#22276E] rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-xl shadow-black/25 flex flex-col gap-3 sm:gap-4 text-xs text-left w-full">
            <h3 className="font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2 text-[10px] sm:text-xs">
              <span className="w-1.5 h-3 bg-[#10B981] rounded-full" /> Predictor Legend & Info
            </h3>
            <ul className="flex flex-col gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] text-slate-400">
              <li className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-500 mt-1.5 shrink-0" />
                <span><strong>Target Score:</strong> First innings score + 1. The model predicts the outcome based on chasing this score.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-500 mt-1.5 shrink-0" />
                <span><strong>Categorical Encoding:</strong> City and team match-up history heavily weigh into the prediction logic.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-500 mt-1.5 shrink-0" />
                <span><strong>Dynamic Recalculations:</strong> Adjusting slides/inputs triggers recalculation instantly within the browser.</span>
              </li>
            </ul>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1E2258] mt-auto py-5 sm:py-6 text-center text-[10px] sm:text-xs text-slate-500 bg-[#050614]">
        <p>© 2026 IPL Prediction Dashboard. Powered by Next.js & Client-Side Logistic Regression Classifier.</p>
      </footer>
    </div>
  );
}
