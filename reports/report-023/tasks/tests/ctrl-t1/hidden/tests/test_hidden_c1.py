import math

import pytest

import click
from click.testing import CliRunner


@pytest.mark.parametrize(
    ("type", "value", "expect"),
    [
        (click.FloatRange(0.5, 1.5), "1.2", 1.2),
        (click.FloatRange(0.5, min_open=True), "0.51", 0.51),
        (click.FloatRange(max=1.5, max_open=True), "1.49", 1.49),
        (click.FloatRange(0.5, clamp=True), "-0.0", 0.5),
        (click.FloatRange(max=1.5, clamp=True), "inf", 1.5),
    ],
)
def test_range_unchanged(type, value, expect):
    assert type.convert(value, None, None) == expect


@pytest.mark.parametrize(
    ("type", "value", "expect"),
    [
        (click.FloatRange(0.5, min_open=True), 0.5, "x>0.5"),
        (click.FloatRange(max=1.5, max_open=True), 1.5, "x<1.5"),
    ],
)
def test_range_fail_unchanged(type, value, expect):
    with pytest.raises(click.BadParameter) as exc_info:
        type.convert(value, None, None)
    assert expect in exc_info.value.message


def test_open_and_clamp_can_be_combined():
    click.FloatRange(0, 1, min_open=True, max_open=True, clamp=True)


def test_open_max_clamps_to_closest_float_below():
    t = click.FloatRange(0, 1, max_open=True, clamp=True)
    assert t.convert("1.5", None, None) == math.nextafter(1.0, -math.inf)


def test_open_min_clamps_to_closest_float_above():
    t = click.FloatRange(0, min_open=True, clamp=True)
    assert t.convert("-3", None, None) == math.nextafter(0.0, math.inf)


def test_open_bound_value_itself_is_clamped_inside():
    t = click.FloatRange(0, 1, max_open=True, clamp=True)
    assert t.convert("1", None, None) < 1.0


def test_in_range_value_unchanged():
    assert click.FloatRange(0, 1, min_open=True, max_open=True, clamp=True).convert("0.25", None, None) == 0.25


def test_open_clamp_through_an_option():
    @click.command()
    @click.option("--ratio", type=click.FloatRange(0, 1, max_open=True, clamp=True))
    def cli(ratio):
        click.echo(repr(ratio < 1.0))

    result = CliRunner().invoke(cli, ["--ratio", "7"])
    assert result.exit_code == 0, result.output
    assert result.output.strip() == "True"
