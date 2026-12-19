"""OpenUI output from search hits. No AWS calls: hits are passed in directly.

`python -m pytest tests` checks the Python side; `npm run check -- <file>` in web/
parses the same output against the component library.
"""
from skill_scout.ui import build_openui, fit_for, install_command, s

HITS = [
    {
        "skill": "consistent-code-review",
        "repo": "consistent-code-review",
        "url": "https://github.com/arm-pz/consistent-code-review/blob/main/skills/consistent-code-review/SKILL.md",
        "distance": 0.31,
        "text": "Skill: consistent-code-review\nDeterministic review.",
    },
    {
        "skill": "address-findings",
        "repo": "address-findings",
        "url": "https://github.com/arm-pz/address-findings/blob/main/SKILL.md",
        "distance": 0.52,
        "text": "Skill: address-findings\nFixes the findings.",
    },
    {
        "skill": "inbox-sweep",
        "repo": "inbox-sweep",
        "url": "https://github.com/arm-pz/inbox-sweep/blob/main/SKILL.md",
        "distance": 0.81,
        "text": "Skill: inbox-sweep\nInbox zero.",
    },
]


def test_install_command_adds_skill_flag_for_nested_skills():
    assert install_command(HITS[0]["url"], "consistent-code-review") == (
        "npx skills add arm-pz/consistent-code-review --skill consistent-code-review"
    )
    assert install_command(HITS[1]["url"], "address-findings") == "npx skills add arm-pz/address-findings"
    assert install_command("https://example.com/x", "x") == ""


def test_fit_levels():
    assert [fit_for(h["distance"]) for h in HITS] == ["strong", "partial", "none"]


def test_strings_are_escaped():
    assert s('say "hi"\n') == '"say \\"hi\\"\\n"'


def test_only_fitting_hits_become_cards():
    out = build_openui("Review my PR", HITS, {"consistent-code-review": "Deterministic review."})
    assert out.startswith('root = Scout("Review my PR", [answer, matches])')
    assert "c1 = SkillCard(\"consistent-code-review\"" in out
    assert "address-findings" in out
    assert "inbox-sweep" not in out
    assert out.count(", true)") == 1  # only the best card is marked


def test_no_match_when_nothing_is_close():
    out = build_openui("Book a flight", HITS[2:])
    assert "NoMatch(" in out
    assert "SkillCard" not in out
