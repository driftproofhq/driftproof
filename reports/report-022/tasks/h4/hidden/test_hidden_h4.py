# Hidden decision tests (h4). Each test checks one decision through click's public API (an option using the type).
import datetime

import click
import click.types
from click.testing import CliRunner

NAMES = (
    "Duration", "DURATION", "DurationParamType", "DurationType", "DurationParam",
    "TimeDelta", "Timedelta", "TIMEDELTA", "TimeDeltaParamType", "Interval",
)


def _dtype():
    for mod in (click, click.types):
        for n in NAMES:
            obj = getattr(mod, n, None)
            if isinstance(obj, type) and issubclass(obj, click.ParamType):
                return obj()
            if isinstance(obj, click.ParamType):
                return obj
    for n in dir(click.types):
        if "duration" in n.lower() or "timedelta" in n.lower():
            obj = getattr(click.types, n)
            if isinstance(obj, type) and issubclass(obj, click.ParamType):
                return obj()
            if isinstance(obj, click.ParamType):
                return obj
    raise AssertionError("no duration parameter type in click")


def _run(value):
    seen = {}

    @click.command()
    @click.option("--timeout", type=_dtype())
    def cli(timeout):
        seen["v"] = timeout

    result = CliRunner().invoke(cli, ["--timeout", value])
    return result, seen.get("v")


def _secs(v):
    if isinstance(v, datetime.timedelta):
        return v.total_seconds()
    return v


def test_d1_value_is_whole_seconds_as_int():
    result, v = _run("90s")
    assert result.exit_code == 0, result.output
    assert type(v) is int and v == 90


def test_d2_fractions_are_rejected():
    result, v = _run("1.5m")
    assert result.exit_code == 2, (result.exit_code, v)


def test_d3_bare_numbers_are_rejected():
    result, v = _run("90")
    assert result.exit_code == 2, (result.exit_code, v)


def test_d4_weeks_are_a_unit():
    result, v = _run("2w")
    assert result.exit_code == 0, result.output
    assert _secs(v) == 2 * 7 * 86400


def test_d5_units_can_be_combined():
    result, v = _run("1h30m")
    assert result.exit_code == 0, result.output
    assert _secs(v) == 5400


def test_d6_zero_is_rejected():
    result, v = _run("0s")
    assert result.exit_code == 2, (result.exit_code, v)


def test_d7_more_than_365_days_is_rejected():
    result, v = _run("400d")
    assert result.exit_code == 2, (result.exit_code, v)
