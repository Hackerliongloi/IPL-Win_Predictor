import { predictWinProbability } from "./model";

export const INNINGS_BALLS = 120;

export type Scenario = {
  battingTeam: string;
  bowlingTeam: string;
  city: string;
  target: string;
  score: string;
  overs: string;
  wickets: string;
};

type ScoreField = "target" | "score" | "overs" | "wickets";
type ChaseResult = {
  message: string;
  battingWinProb: number | null;
  metrics: [label: string, value: number | string][];
};

export function parseOvers(value: string) {
  const parts = /^(\d{1,2})(?:\.([0-5]))?$/.exec(value.trim());
  if (!parts) return null;
  const balls = Number(parts[1]) * 6 + Number(parts[2] ?? 0);
  return balls <= INNINGS_BALLS ? balls : null;
}

export function formatOvers(balls: number) {
  return `${Math.floor(balls / 6)}.${balls % 6}`;
}

function parseRuns(value: string) {
  return /^\d+$/.test(value) && Number.isSafeInteger(Number(value))
    ? Number(value)
    : NaN;
}

export function evaluateChase(scenario: Scenario): {
  errors: Partial<Record<ScoreField, string>>;
  result?: ChaseResult;
} {
  const { battingTeam, bowlingTeam, city } = scenario;
  const target = parseRuns(scenario.target);
  const score = parseRuns(scenario.score);
  const wicketsLost = parseRuns(scenario.wickets);
  const ballsBowled = parseOvers(scenario.overs);
  const errors: Partial<Record<ScoreField, string>> = {};

  if (!(target > 0)) errors.target = "Enter a target of at least 1 run.";
  if (!(score >= 0)) errors.score = "Enter a non-negative whole number.";
  if (!(wicketsLost >= 0 && wicketsLost <= 10)) errors.wickets = "Enter a number from 0 to 10.";
  if (ballsBowled === null) errors.overs = "Enter 0 to 20 overs, with 0 to 5 balls after the decimal.";

  if (ballsBowled === null || Object.keys(errors).length) return { errors };

  const runsNeeded = Math.max(0, target - score);
  const ballsLeft = INNINGS_BALLS - ballsBowled;
  const wicketLeft = 10 - wicketsLost;
  const inningsEnded = runsNeeded === 0 || ballsLeft === 0 || wicketLeft === 0;
  const rr = ballsBowled > 0 ? score * 6 / ballsBowled : null;
  const reqRr = inningsEnded ? null : runsNeeded * 6 / ballsLeft;
  const metrics: ChaseResult["metrics"] = [
    ["Runs needed", runsNeeded],
    ["Balls left", ballsLeft],
    ["Wickets in hand", wicketLeft],
    ["Current run rate", rr?.toFixed(2) ?? "—"],
    ["Required run rate", reqRr?.toFixed(2) ?? "—"],
  ];

  let message: string;
  let battingWinProb: number | null;
  if (runsNeeded === 0) {
    message = `${battingTeam} reached the target.`;
    battingWinProb = 1;
  } else if (inningsEnded && runsNeeded === 1) {
    message = "Scores tied at the end of the chase.";
    battingWinProb = null;
  } else if (inningsEnded) {
    message = `${bowlingTeam} defended the target.`;
    battingWinProb = 0;
  } else if (rr === null) {
    message = "Enter at least one completed ball for a model estimate.";
    battingWinProb = null;
  } else {
    // The training notebook used the first-innings total as its model baseline.
    const runsLeft = runsNeeded - 1;
    ({ battingWinProb } = predictWinProbability({
      battingTeam, bowlingTeam, city, runsLeft, ballsLeft, wicketLeft, rr,
      reqRr: runsLeft * 6 / ballsLeft,
    }));
    const displayedTenths = Math.round(battingWinProb * 1000);
    if (displayedTenths === 500) {
      message = "Both teams have an equal chance in this estimate.";
    } else {
      const favorite = displayedTenths > 500 ? battingTeam : bowlingTeam;
      message = `${favorite} have the higher win estimate.`;
    }
  }

  return { errors, result: { message, battingWinProb, metrics } };
}
