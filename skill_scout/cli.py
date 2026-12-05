from __future__ import annotations

import argparse

from .config import settings


def main() -> None:
    parser = argparse.ArgumentParser(prog="skill-scout")
    sub = parser.add_subparsers(dest="cmd", required=True)
    sub.add_parser("fetch", help="clone or update the repos in sources.yaml")
    sub.add_parser("ingest", help="rebuild the vector index")
    p_search = sub.add_parser("search", help="find matching skills (no LLM call)")
    p_search.add_argument("query")
    p_search.add_argument("-k", type=int, default=5)
    p_ask = sub.add_parser("ask", help="get a recommendation from Claude on Bedrock")
    p_ask.add_argument("question")
    sub.add_parser("costs", help="summarise logs/usage.jsonl")
    args = parser.parse_args()

    try:
        if args.cmd == "fetch":
            from .fetch import fetch_repos
            fetch_repos()
        elif args.cmd == "ingest":
            from .ingest import ingest
            ingest()
        elif args.cmd == "search":
            from .search import search
            for i, hit in enumerate(search(args.query, k=args.k), 1):
                print(f"{i}. {hit['skill']:<28} distance={hit['distance']}  {hit['url']}")
        elif args.cmd == "ask":
            from .answer import ask
            print(ask(args.question))
        elif args.cmd == "costs":
            from .usage import summarise
            summarise()
    finally:
        if settings.langfuse_enabled:
            from langfuse import get_client
            get_client().flush()   # short CLI runs exit before traces are sent otherwise


if __name__ == "__main__":
    main()
