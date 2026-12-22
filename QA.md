# Zippto Night Owl | Release checks

Run from the project root. The source archive stays outside the repository.

- python verify.py ../data — raw CSV cross-check using DuckDB. Checks consistency with the analysis, not the competition's private answer key.
- python qa_reference.py then node test_metrics.cjs — recompute Pandas references and compare dashboard functions for every filter combination. Requires Node 22+ for the optional test only. See results/filter-tests.txt and results/verification.txt.
- python bundle.py — generate the standalone HTML including the CFO PDF. The Streamlit entry app.py uses the same bundle. The PDF in the release matched the embedded bytes.

The 810 combinations cover 5 city selections × 6 hour scopes × 9 weeks/scopes × 3 assignment options. For 675 nonempty selections we checked count, gross GMV, AOV, CM/order, repeat, on-time, total contribution and refund rate. The 135 selections for 04–06 are empty. The browser now reconstructs cost using the original store-night order count before aggregation. A whole-rupee change to the opening contribution total reflects removal of intermediate rounding.

Chrome checks covered all seven pages, day/night and empty-state reset, store drill-down, CSV and PDF download events, weekly evidence, five suggested queries, the Q12 SQL disclosure, and saving/restoring a Bengaluru scenario. A 390 px frame was used for mobile overview inspection. Streamlit AppTest checked app startup separately. A hosted Streamlit session, real phone and official scoring have not been tested.

## Before submission
Check that sharing the recoded extract is permitted. Verify the model yourself, record your AI review honestly, and create your own genuine commits. Deploy app.py, open all three public links signed out, download the report, and test the filter and scenario demo before locking links. The question feature uses keywords, not a general language model. Scenario prices outside ₹0 and ₹25 are illustrative. The forecast assumes unchanged policy.
