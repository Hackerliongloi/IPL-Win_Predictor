// Auto-generated from pipe.pkl. Do not modify manually.

export const INTERCEPT = -1.3386135921374835;

export const COEFFICIENTS = [-0.8917078562666555, 0.493458686259002, -0.6966858590087952, -0.618954187596464, -0.5245690934445755, -0.5834655249484447, -0.6307285149818733, -0.5145928806539657, -0.7840362965218416, -0.161436910019206, 0.48286233535370865, -0.40383773128422434, -0.579712768727136, -0.5257936358912552, 0.09684411252293199, -0.39969431894434604, -0.060005651250039864, -0.2088722528515463, -0.23610142476865636, 0.39685962896435417, 0.4008457840942602, -0.33552848066884255, -3.8128845558698115, 0.8348979595688628, -0.23853454372089442, -0.4935350462253392, 0.8174942941748388, 0.09706045668265247, 0.7398221831798026, 0.1301399034923003, -0.8040545278102068, -0.55091124215672, 0.03496324173505587, -0.1671840456001997, 2.075618887429267, 0.7752851147910071, 0.19925261061303742, 3.8082184215472, 1.436745827029806, 0.6021480393399719, 0.4055046591611956, -0.30843632645477137, 0.4506533272608244, 0.07534761083781961, 1.0914690244099976, 0.5386723330112823, -0.35427549105787076, 1.5472370959156279, -2.1599429938153256, 0.7956851325764186, -0.2760028702645026, 0.6612495721823637, -0.053823094924620465, 0.050021055303721085, 0.5373140836730314, 0.06261081120789729, -0.05407538942471711];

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
