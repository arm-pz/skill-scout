# Notes for coding agents

- The build plan, file-by-file code and step order are in docs/PLAN.md. Follow its steps in order.
- Python 3.12, virtual env in .venv. Run commands as `python -m skill_scout.cli <command>`.
- Never commit .env, data/ or logs/.
- Model IDs, region and prices come from .env; don't hard-code them.
- Evals: `python evals/run_eval.py`. Keep each results file; don't overwrite old ones.
