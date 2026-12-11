# User Evaluation Plan

## Objective

Compare how participants find a suitable shelter using two methods:

- **A - Unguided search:** explore a generic map or list without category or urgency filters or available-inventory indicators.
- **B - Guided search:** use Community Donation Matcher to filter by proximity, category, and urgency, and check inventory progress in real time.

The evaluation will measure whether guided search helps participants find a verified shelter with an active need more quickly and with fewer interactions, and compare perceived satisfaction.

## Preparation

- Use the same device, starting location, and dataset for both conditions. For the sample tasks, set the starting point to `40.4169, -3.7035` and confirm that the test dataset contains the listed items and quantities.
- Assign each participant an anonymous code (`P01`, `P02`, etc.); do not record names or personal information.
- Randomize and balance condition order: half of the participants start with A and half with B (`A/B` and `B/A`). Keep task order consistent within each pair or counterbalance it as well.
- Read each task verbatim. Do not suggest filters, routes, or shelters; record any assistance if a participant asks for help.

## Scenarios

In each scenario, the task is complete when the participant identifies and selects a shelter. Use the same goals for both conditions.

1. **Nearby critical need:** find a verified shelter within 2 km with an active, critical food need. In the test dataset, the target is `Cestas de alimentos` (food baskets) at Refugio Puerta del Sol.
2. **Specific item within a set radius:** find a verified shelter within 5 km that needs rice. In the test dataset, searching for `arroz` (rice) in the `food` category should find `Arroz y legumbres` (rice and legumes).
3. **Check inventory before traveling:** before making the trip, verify whether a verified shelter within 10 km still needs medical masks and how many remain. In the test dataset, `Mascarillas medicas` (medical masks) shows `75 / 120` fulfilled, leaving 45.

If a need is no longer active or the test data changes, record the discrepancy and restore the dataset before continuing; do not score an unexpected data change as a participant error.

## Participant Procedure

1. Explain the purpose, obtain consent, and assign the participant code. Confirm the device and starting location, and ask the participant to say aloud when each task is complete.
2. Assign condition order (`A/B` or `B/A`) according to the counterbalancing plan. Present the three scenarios in a counterbalanced order and repeat the same goals in the second condition.
3. Start the timer after reading each task. Stop it when the participant says they are done and selects a shelter, or when the 5-minute limit is reached. Record `incomplete` if the task is not completed within the limit.
4. Record screen taps/interactions using a screen recording or observer count. Count each intentional tap on controls, the map, the list, or buttons; do not count individual keyboard keystrokes as separate taps.
5. After each condition, ask the participant to rate satisfaction from 1 to 5 and briefly note questions, observed errors, or spontaneous comments.

## Metrics

| Metric | Recording and criteria |
|---|---|
| Task completion time | Seconds from the end of the task prompt to shelter selection. Record `incomplete` if the task exceeds 300 seconds. |
| Taps/interactions | Number of intentional taps from task start to completion or abandonment, excluding individual keyboard keystrokes. |
| Supply accuracy/alignment | Success (`1`) if the participant selects a verified shelter with an active need for the requested item and meets the task's radius/category/urgency requirements; otherwise, failure (`0`). For Task 3, the participant must also identify the correct remaining quantity. |
| Perceived satisfaction | Rate from 1 to 5 after each condition: `1` = very dissatisfied, `5` = very satisfied. Record one rating per condition and participant. |

For the summary, compare median time and taps, the percentage of supply-aligned tasks, and average satisfaction by condition. Separate incomplete tasks from completed tasks when calculating times.

## Session Log

Use one row per participant, scenario, and condition. Add rows as needed.

| Participant | Order (A/B or B/A) | Scenario (1-3) | Condition (A/B) | Time (s) | Taps | Alignment (0/1) | Satisfaction (1-5) | Notes |
|---|---|---:|:---:|---:|---:|:---:|:---:|---|
|  |  |  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |  |  |
|  |  |  |  |  |  |  |  |  |

## Findings

- **Participants and sessions completed:** __________________________________________
- **Observed differences between A and B:** _________________________________________
- **Usability issues or recurring comments:** ________________________________________
- **Recommended changes:** _______________________________________________________

## Limitations

- A small or convenience sample may not represent all donors.
- Location, connectivity, device, and map familiarity can affect task times; keep them consistent where possible and note exceptions.
- The prototype and test dataset do not guarantee that a shelter's real inventory remains up to date during a donation.
- The unguided condition may differ in features and presentation; document those differences to avoid attributing effects of other interface changes to filtering alone.