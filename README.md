# Zippto Night Owl | India AI Open, Build
Start with Zippto-Decision-Report.pdf. The decision depends on paid demand at each city's fixed cost. The fee experiment does not identify the effect of opening nights.

## Reproduce
Python 3.11 or 3.12. Run from the extracted project directory. Download and extract the [v1.1 data](https://d2ufls9ug2ki79.cloudfront.net/uploaded/1797833337810-zippto_night_owl_v1.1.zip) outside this directory. Replace ../data with the folder containing orders.csv.
```
python -m pip install -r requirements.txt
python build.py ../data > results/audit.txt
python verify.py ../data
python export.py
python check.py
streamlit run app.py
```
build.py creates in-memory SQLite tables and runs questions.sql in order. raw holds original timestamps and IDs, clean holds delivered IDs, post contains launch-period order economics, fixed is the enabled calendar and users is the full assignment table. See results/answers.md for the paired output. Experiment margin is before shared fixed costs. Dashboard CM includes allocated costs. The included Parquet extract uses recoded buyer keys for repeat rates, excluding original customer IDs. Check sharing rights before publishing row-level extracts. The code assumes v1.1, including its fixed calendar, fees and one refund per parent; review assertions and memo before using other versions.

The dashboard runs from the included results without raw data. Deploy app.py from your public GitHub repo on Streamlit Community Cloud. Check the PDF, dashboard filters, drill-down and repo signed out. The chat accepts supported metric keywords and grouping phrases; include scope in the question itself. It does not generate SQL or use an external model.

To regenerate the report, install WeasyPrint with its system libraries and DejaVu fonts, then run python report.py. Narrative is specific to this snapshot. Review any changes to the data before exporting.
 
## Review before submission
Re-run the duplicate-ID check on O0000129, recompute the 896-night ledger, and verify the 42,000-user denominator. Document what you personally checked and the AI mistake you reproduced. Only attest to work you have actually reviewed and completed. Use genuine commits as you improve the analysis. Do not upload the source archive.

## Methods and hosting
- https://learn.microsoft.com/en-us/xbox/playfab/live-service-management/game-configuration/experiments/experimentation-keys
- https://otexts.com/fpptr/tscv.html
- https://docs.streamlit.io/deploy/streamlit-community-cloud

## Verification and scenario assumptions
verify.py reads the raw inputs with DuckDB, uses timezone-aware conversion and a separate decimal cost ledger, and tests the reported v1.1 values. See results/verification.txt. Tests check agreement with our first implementation. The official answer key is unavailable.
Simulator uses observed orders for the mixed baseline. For each single-fee policy the projected variable contribution divided by the observed arm mean per order recovers projected order volume. Fees and costs then change independently of the demand slider. The store-count slider assumes full avoidability and unchanged demand unless adjusted. Changing the footprint does not simulate routing or service quality.

## Dashboard
Use Simulator for city-level intervals, Overview for filters and drill-down, and Fee experiment for assignment-level outcomes. Simulator has independent filters. The rule-based Ask the data view supports single metrics and simple groupings. Inspect the displayed scope and use Overview for cross-checks.

## Dashboard edition
Deploy app.py with the complete extracted repository on Python 3.12. The Streamlit entry point embeds the custom HTML/CSS/JS dashboard. data.js contains a compressed, pseudonymized order-level extract, accessible to viewers. Check contest data-sharing terms before publishing. No network calls or keys are required for dashboard queries. The original native Streamlit analysis is preserved as analysis_app.py for cross-checking. check.py tests that reference implementation. The new interface was separately browser-checked. Run python bundle.py to create a standalone HTML file for current Chrome or Edge. The HTML file is for review, not a submission URL.

## Interactive edition
The default page displays all four cities, all eight weeks, both groups and night orders in IST. Click any metric to change the weekly chart and city-by-week matrix. Comparison views intentionally retain all cities or both groups. Each KPI sparkline shows eight weeks. Pick a matrix cell, choose a store and export its hourly figures. Reset restores the opening night view. Simulator saves up to five scenarios for the current page session. For example, compare Bengaluru at ₹25 with a demand change of 0% and −10%. These are projections, not actual savings. The experiment tab includes all assigned users and has independent weekly controls. The results and executive report are for v1.1 only.

For the release audit, limitations and optional Node tests, see QA.md. The pinned Streamlit version runs the dashboard using st.iframe. The separate reference app analysis_app.py is not the deployment entry point.
