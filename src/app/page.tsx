"use client";

import Image from "next/image";
import { useState } from "react";
import { BATTING_TEAMS, BOWLING_TEAMS, CITIES } from "./model";
import { evaluateChase, formatOvers, INNINGS_BALLS, parseOvers, type Scenario } from "./chase";

const TEAM_CODES: Record<string, string> = {
  "Chennai Super Kings": "CSK",
  "Delhi Capitals": "DC",
  "Gujarat Titans": "GT",
  "Kolkata Knight Riders": "KKR",
  "Lucknow Super Giants": "LSG",
  "Mumbai Indians": "MI",
  "Punjab Kings": "PBKS",
  "Rajasthan Royals": "RR",
  "Royal Challengers Bengaluru": "RCB",
  "Sunrisers Hyderabad": "SRH",
};

const EXAMPLE: Scenario = {
  battingTeam: "Royal Challengers Bengaluru",
  bowlingTeam: "Chennai Super Kings",
  city: "Bengaluru",
  target: "176",
  score: "112",
  overs: "13.2",
  wickets: "3",
};

const SCORE_FIELDS = [
  { name: "target", label: "Target" },
  { name: "score", label: "Current score" },
  { name: "overs", label: "Overs" },
  { name: "wickets", label: "Wickets lost" },
] as const;

export default function Home() {
  const [scenario, setScenario] = useState(EXAMPLE);
  const { errors, result } = evaluateChase(scenario);
  const battingWinProb = result?.battingWinProb ?? null;
  const battingTenths = battingWinProb === null ? null : Math.round(battingWinProb * 1000);
  const ballsBowled = parseOvers(scenario.overs);
  const { battingTeam, bowlingTeam, city } = scenario;
  const battingCode = TEAM_CODES[battingTeam];
  const bowlingCode = TEAM_CODES[bowlingTeam];

  function update(field: keyof Scenario, value: string) {
    setScenario((previous) => ({ ...previous, [field]: value }));
  }

  function swapTeams() {
    setScenario((previous) => ({
      ...previous,
      battingTeam: previous.bowlingTeam,
      bowlingTeam: previous.battingTeam,
    }));
  }

  return (
    <>
      <header className="site-header">
        <div className="shell header-inner">
          <span className="brand">IPL Win Predictor</span>
          <nav className="site-nav" aria-label="Main navigation">
            <a href="#calculator" aria-current="location">Calculator</a>
          </nav>
        </div>
      </header>

      <main className="shell" id="calculator">
        <div className="match-strip" role="region" aria-label="Match scorecard">
          <div>
            <p className="match-city">{city}</p>
            <h1>{battingCode} vs {bowlingCode}</h1>
          </div>
          <div className="match-tally">
            <strong>{errors.score ? "—" : scenario.score}/{errors.wickets ? "—" : scenario.wickets}</strong>
            <p className="match-meta">
              {ballsBowled !== null && <span>{formatOvers(ballsBowled)} overs</span>}
              <span>Target <b>{errors.target ? "—" : scenario.target}</b></span>
            </p>
          </div>
        </div>

        <div className="dashboard">
          <section className="card setup" aria-labelledby="setup-title">
            <header className="card-heading">
              <h2 id="setup-title">Match setup</h2>
              <button className="swap-teams" type="button" onClick={swapTeams}>Swap teams</button>
            </header>
            <div id="chase-form">
              <div className="form-grid">
                <label>
                  Batting team
                  <select value={battingTeam} onChange={(event) => {
                    const selection = event.target.value;
                    if (selection === bowlingTeam) swapTeams();
                    else update("battingTeam", selection);
                  }}>
                    {BATTING_TEAMS.map((team) => <option key={team}>{team}</option>)}
                  </select>
                </label>
                <label>
                  Bowling team
                  <select value={bowlingTeam} onChange={(event) => update("bowlingTeam", event.target.value)}>
                    {BOWLING_TEAMS.filter((team) => team !== battingTeam).map((team) =>
                      <option key={team}>{team}</option>
                    )}
                  </select>
                </label>
                <label>
                  Match city
                  <select value={city} onChange={(event) => update("city", event.target.value)}>
                    {CITIES.map((name) => <option key={name}>{name}</option>)}
                  </select>
                </label>
              </div>
              <fieldset>
                <legend>Chase scorecard</legend>
                <div className="form-grid">
                  {SCORE_FIELDS.map(({ name, label }) => {
                    const error = errors[name];
                    return (
                      <div className="score-field" key={name}>
                        <label htmlFor={name}>{label}</label>
                        <input id={name} type="text" inputMode={name === "overs" ? "decimal" : "numeric"}
                          value={scenario[name]} onChange={(event) => update(name, event.target.value)}
                          aria-invalid={Boolean(error)}
                          aria-describedby={error ? `${name}-error` : undefined}
                        />
                        {error && <span className="error" id={`${name}-error`}>{error}</span>}
                      </div>
                    );
                  })}
                  <label className="overs-slider">
                    Adjust balls completed
                    <input type="range" min={0} max={INNINGS_BALLS} step={1}
                      value={ballsBowled ?? 0}
                      aria-valuetext={ballsBowled === null ? "Enter valid overs" : `${ballsBowled} balls completed`}
                      onChange={(event) => update("overs", formatOvers(event.target.valueAsNumber))}
                    />
                  </label>
                </div>
              </fieldset>
            </div>
          </section>

          <div className="results">
            <section className="card prediction" aria-labelledby="prediction-title">
              <header className="card-heading">
                <h2 id="prediction-title">Win probability</h2>
              </header>
              <div className="prediction-body" role="status" aria-atomic="true">
                <p className="prediction-note">{result?.message ?? "Enter a valid scorecard to see the prediction."}</p>
                {battingTenths !== null && (
                  <div className="probability-content">
                    <div className="teams">
                      <div className="team team-batting">
                        <Image className="team-logo" src={`/team-logos/${battingCode}.webp`} width={52} height={52} alt="" unoptimized />
                        <div className="team-role">
                          <span>{battingCode}</span>
                          <p>{battingTeam} · Batting</p>
                        </div>
                        <strong>{(battingTenths / 10).toFixed(1)}%</strong>
                      </div>
                      <div className="team team-bowling">
                        <Image className="team-logo" src={`/team-logos/${bowlingCode}.webp`} width={52} height={52} alt="" unoptimized />
                        <div className="team-role">
                          <span>{bowlingCode}</span>
                          <p>{bowlingTeam} · Bowling</p>
                        </div>
                        <strong>{((1000 - battingTenths) / 10).toFixed(1)}%</strong>
                      </div>
                    </div>
                    <div className="probability-bar" aria-hidden="true">
                      <span style={{ width: `${battingTenths / 10}%` }} />
                    </div>
                  </div>
                )}
              </div>
            </section>

            {result && (
              <section className="card pressure" aria-labelledby="pressure-title">
                <header className="card-heading"><h2 id="pressure-title">Chase equation</h2></header>
                <dl className="metrics">
                  {result.metrics.map(([label, value]) => (
                    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                  ))}
                </dl>
              </section>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
