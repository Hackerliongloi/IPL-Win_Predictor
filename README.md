# IPL Win Predictor

An interactive win-probability dashboard for standard 20-over IPL chases. The calculator updates in the browser as you edit the teams, match city or scorecard.

## Run locally

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Use `npm run build` to create a production build.

## Using the calculator

Enter the target to win, current score, completed overs and wickets lost. Cricket notation treats `13.2` as 13 overs and two legal balls. Use the slider to adjust by one legal ball at a time. The dashboard shows a completed result when the target is reached, the side is all out, or 20 overs have been bowled. A tie is reported when the innings ends with the scores level.

## Model

The browser uses the logistic regression coefficients from the project's fitted scikit-learn model. The original training notebook split individual delivery rows between training and test sets, so some matches can appear in both sets and inflate reported accuracy. The model uses the first-innings total internally as it did during training. The dashboard shows the runs needed to win and uses the completed legal balls entered by the user. Bangalore and Bengaluru are distinct categories in the fitted model.

Team logos are sourced from the [official IPL teams page](https://www.iplt20.com/teams).
