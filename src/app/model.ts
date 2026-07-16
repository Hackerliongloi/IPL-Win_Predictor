// Auto-generated from pipe.pkl. Do not modify manually.

export const INTERCEPT = -1.2254073851802292;

export const COEFFICIENTS = [-0.9108651599430504, 0.428000304665338, -0.7466269755220486, -0.6219886452284725, -0.548733870329588, -0.5809949360074262, -0.6675270842601075, -0.5285935262641424, -0.8094325401700092, -0.19744127791504174, 0.46342737711247156, -0.45605115728389045, -0.6235134243557059, -0.558553716949134, 0.054967278064536565, -0.4428648790082765, -0.09874204605538141, -0.2567817892005812, -0.22528871189663896, 0.35778127621624817, 0.4157845945313534, -0.417618107580125, -3.8854621973467256, 0.8734571235781693, -0.22666329110697558, -0.5399053309796316, 0.8443812401312698, 0.07817047568169098, 0.7298463869651028, 0.09029193581978127, -0.9110880913803207, -0.7910181464130334, 0.022106216111847897, -0.19455921831261253, 2.0724367832832593, 0.7759607418929257, 0.14724200528176032, 3.666298441826055, 1.3306444529998886, 0.5943741240336521, 0.38136479915938715, -0.4274041078270043, 0.42967843064708466, 0.01891912709566068, 1.0425654868524512, 0.48794369225579876, -0.38970579012048334, 1.4568430287156435, -2.158035929994758, 0.7841311634205362, -0.24723250842781014, 0.7180586906700493, -0.05388028207037665, 0.04988251798764642, 0.5386264966801824, 0.05960402307358603, -0.05566929934258911];

export const BATTING_TEAMS = ["Chennai Super Kings", "Delhi Capitals", "Gujarat Titans", "Kolkata Knight Riders", "Lucknow Super Giants", "Mumbai Indians", "Punjab Kings", "Rajasthan Royals", "Royal Challengers Bengaluru", "Sunrisers Hyderabad"];

export const BOWLING_TEAMS = ["Chennai Super Kings", "Delhi Capitals", "Gujarat Titans", "Kolkata Knight Riders", "Lucknow Super Giants", "Mumbai Indians", "Punjab Kings", "Rajasthan Royals", "Royal Challengers Bengaluru", "Sunrisers Hyderabad"];

export const CITIES = ["Abu Dhabi", "Ahmedabad", "Bangalore", "Bengaluru", "Bloemfontein", "Cape Town", "Centurion", "Chandigarh", "Chennai", "Cuttack", "Delhi", "Dharamsala", "Dubai", "Durban", "East London", "Guwahati", "Hyderabad", "Indore", "Jaipur", "Johannesburg", "Kanpur", "Kimberley", "Kolkata", "Lucknow", "Mohali", "Mumbai", "Navi Mumbai", "New Chandigarh", "Port Elizabeth", "Pune", "Raipur", "Rajkot", "Ranchi", "Sharjah", "Visakhapatnam"];

export interface PredictionInput {
  battingTeam: string;
  bowlingTeam: string;
  city: string;
  runsLeft: number;
  ballsLeft: number;
  wicketLeft: number;
  rr: number;
  reqRr: number;
}

export function predictWinProbability(input: PredictionInput): { battingWinProb: number; bowlingWinProb: number } {
  let z = INTERCEPT;
  let coefIdx = 0;

  // 1. Batting Team One-Hot Encoding (drop first: BATTING_TEAMS[0] which is 'Chennai Super Kings')
  for (let i = 1; i < BATTING_TEAMS.length; i++) {
    const active = input.battingTeam === BATTING_TEAMS[i] ? 1.0 : 0.0;
    z += COEFFICIENTS[coefIdx] * active;
    coefIdx++;
  }

  // 2. Bowling Team One-Hot Encoding (drop first: BOWLING_TEAMS[0] which is 'Chennai Super Kings')
  for (let i = 1; i < BOWLING_TEAMS.length; i++) {
    const active = input.bowlingTeam === BOWLING_TEAMS[i] ? 1.0 : 0.0;
    z += COEFFICIENTS[coefIdx] * active;
    coefIdx++;
  }

  // 3. City One-Hot Encoding (drop first: CITIES[0] which is 'Abu Dhabi')
  for (let i = 1; i < CITIES.length; i++) {
    const active = input.city === CITIES[i] ? 1.0 : 0.0;
    z += COEFFICIENTS[coefIdx] * active;
    coefIdx++;
  }

  // 4. Numeric features (runs_left, balls_left, wicket_left, rr, req_rr)
  z += COEFFICIENTS[coefIdx++] * input.runsLeft;
  z += COEFFICIENTS[coefIdx++] * input.ballsLeft;
  z += COEFFICIENTS[coefIdx++] * input.wicketLeft;
  z += COEFFICIENTS[coefIdx++] * input.rr;
  z += COEFFICIENTS[coefIdx++] * input.reqRr;

  // Logistic function (sigmoid)
  const battingWinProb = 1 / (1 + Math.exp(-z));
  const bowlingWinProb = 1 - battingWinProb;

  return { battingWinProb, bowlingWinProb };
}
