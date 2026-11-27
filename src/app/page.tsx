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
  { name: "target", label: "Target", help: "First-innings total plus 1." },
  { name: "score", label: "Current score", help: null },
  { name: "overs", label: "Overs completed", help: "13.2 means 13 overs and 2 balls." },
  { name: "wickets", label: "Wickets lost", help: null },
] as const;

export default function Home() {
  const [scenario, setScenario] = useState(EXAMPLE);
  const [showAbout, setShowAbout] = useState(false);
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
          <span className="brand">IPL <b>Win Predictor</b></span>
          <nav className="site-nav" aria-label="Main navigation">
            <a href="#calculator" aria-current="location">Calculator</a>
            <a href="#about" onClick={() => setShowAbout(true)}>About the model</a>
          </nav>
        </div>
      </header>

      <div className="stadium-banner" aria-hidden="true" />
      <main className="shell" id="calculator">
        <div className="match-strip" role="region" aria-label="Match scorecard">
          <div>{battingCode} vs {bowlingCode}</div>
          <div id="match-city">{city}</div>
          <div>
            <strong>{errors.score ? "—" : scenario.score}/{errors.wickets ? "—" : scenario.wickets}</strong>
            {ballsBowled !== null && <span className="overs">({formatOvers(ballsBowled)} ov)</span>}
          </div>
          <div>Target <strong>{errors.target ? "—" : scenario.target}</strong></div>
          <div><span className="chasing">{battingCode} chasing</span></div>
        </div>
        <h1>Win Probability</h1>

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
                  {SCORE_FIELDS.map(({ name, label, help }) => {
                    const error = errors[name];
                    return (
                      <div className="score-field" key={name}>
                        <label htmlFor={name}>{label}</label>
                        <input id={name} type="text" inputMode={name === "overs" ? "decimal" : "numeric"}
                          value={scenario[name]} onChange={(event) => update(name, event.target.value)}
                          aria-invalid={Boolean(error)}
                          aria-describedby={error || help ? `${name}-hint` : undefined}
                        />
                        {(error || help) && <span className={error ? "error" : "hint"} id={`${name}-hint`}>{error || help}</span>}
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
                  <>
                    <div className="teams">
                      <div className="team team-batting">
                        <div className="team-role">
                          <Image className="team-logo" src={`/team-logos/${battingCode}.webp`} width={52} height={52} alt="" unoptimized />
                          <span>{battingCode}</span>
                        </div>
                        <strong>{(battingTenths / 10).toFixed(1)}%</strong>
                        <p>{battingTeam} · Batting</p>
                      </div>
                      <div className="team team-bowling">
                        <div className="team-role">
                          <Image className="team-logo" src={`/team-logos/${bowlingCode}.webp`} width={52} height={52} alt="" unoptimized />
                          <span>{bowlingCode}</span>
                        </div>
                        <strong>{((1000 - battingTenths) / 10).toFixed(1)}%</strong>
                        <p>{bowlingTeam} · Bowling</p>
                      </div>
                    </div>
                    <div className="probability-bar" aria-hidden="true">
                      <span style={{ width: `${battingTenths / 10}%` }} />
                    </div>
                  </>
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

        <details id="about" className="card about" open={showAbout}
          onToggle={(event) => setShowAbout(event.currentTarget.open)}>
          <summary>About the model</summary>
          <p>The estimates come from a logistic regression model trained on historical IPL chase deliveries. It uses the teams, city, runs and balls remaining, wickets in hand, and both run rates. The calculator supports standard 20-over chases and updates as you edit the scorecard.</p>
        </details>
      </main>
    </>
  );
}
