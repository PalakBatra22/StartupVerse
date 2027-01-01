# StartupVerse lab 01 · From a subscriber to a desk

Run `npm run dev` inside the startupverse folder and open the local URL it prints.
Use a fresh browser profile if you already have a game you want to keep.

## Predict the next turn

Launch with Students and ₹50,000. Set the price to ₹200, ads to ₹0,
and choose two marketers. Leave support at zero.

| Month | Leads | Joined | Left | Subscribers | Closing cash |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 210 | 21 | 0 | 21 | ₹49,200 |
| 2 | 210 | 21 | 1 | 41 | ₹52,400 |

At the reference price 10% subscribe. Two marketers bring 180 leads on top
of 30 free leads. Only existing customers can leave, so the second turn
loses round(21 × 0.05) = 1. Monthly costs are ₹2,000 + 2 × ₹1,500.
The second turn brings in 41 × ₹200 = ₹8,200. Subtract costs and add
₹3,200 to the first closing balance.

Try selecting Tech campus in Explore offices. Look at the sample team,
then return to your office. Your cash and team should be unchanged.

## Follow a turn in the code

1. Open src/components/MonthlyPlan.tsx. The select controls change a draft team.
   The submit handler sends price, ad spend and that team to onRun.
2. In src/App.tsx find onRun. It calls advance, then stores the result in
   localStorage and React state. Reloading the page restores the saved game.
3. In src/model.ts find advance. It validates seats before computing sales.
   Math.max keeps the highest subscriber count. stageOf counts the thresholds
   reached and subtracts one because arrays start at index zero.
4. In src/components/Office.tsx find Scene. A desk at row 1, column 2
   in a three-column office corresponds to team[1 * 3 + 2], the sixth person.
   An empty slot gives undefined, so Desk skips drawing a person.

## Make one change yourself

Change the coworking target in src/model.ts from 25 to 20. Predict the
first month when six seats become available. Start a fresh run and check.
Restore 25 afterwards. Run `npm test` to exercise the model and rendered offices,
then `npm run build` for type checking and packaging. Use `git diff` to read
the local edits before considering a commit.

## Lab 02 · Follow a marketplace order

Choose Students and Marketplace. Before launching, predict the receipt.

1. ₹1,000 of ads buys 50 leads at ₹20 each. Add 30 organic leads.
2. At the default 10% commission, 8 of 80 leads become active buyers.
3. Two orders each at ₹1,000 means ₹16,000 flows through the marketplace.
4. Your company earns 10% of that amount, or ₹1,600. Processing costs ₹320.
5. Subtract ₹2,000 overhead and ₹1,000 ads. The monthly loss is ₹1,720.

In src/components/StartupForm.tsx, choosing a radio button changes React state.
That triggers a new render. The example calls advance on a temporary company,
so experimenting never writes to the saved game. In src/model.ts, sales uses
a switch to calculate what the company earns and spends for each model.
Try changing the processing rate from 0.02 to 0.03. The fee rises by ₹160.
Run npm test to see which assumption changed, then restore the original rate.
