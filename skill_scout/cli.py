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
    p_search.add_argument("--ui", action="store_true", help="print the answer as OpenUI Lang")
    p_ask = sub.add_parser("ask", help="get a recommendation from Claude on Bedrock")
    p_ask.add_argument("question")
    p_ask.add_argument("--ui", action="store_true", help="answer in OpenUI Lang (for the web UI)")
    p_serve = sub.add_parser("serve", help="run the web UI and its /api/ask endpoint")
    p_serve.add_argument("--port", type=int, default=8787)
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
            if args.ui:
                from .ui import search_openui
                print(search_openui(args.query, k=args.k), end="")
                return
            from .search import search
            for i, hit in enumerate(search(args.query, k=args.k), 1):
                print(f"{i}. {hit['skill']:<28} distance={hit['distance']}  {hit['url']}")
        elif args.cmd == "ask":
            if args.ui:
                from .ui import stream_openui
                for text in stream_openui(args.question):
                    print(text, end="", flush=True)
                print()
                return
            from .answer import ask
            print(ask(args.question))
        elif args.cmd == "serve":
            from .server import serve
            serve(port=args.port)
        elif args.cmd == "costs":
            from .usage import summarise
            summarise()
    finally:
        if settings.langfuse_enabled:
            from langfuse import get_client
            get_client().flush()   # short CLI runs exit before traces are sent otherwise


if __name__ == "__main__":
    main()
