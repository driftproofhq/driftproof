import click
from click.testing import CliRunner


def test_open_min_clamps_to_next_integer_above():
    assert click.IntRange(10, min_open=True, clamp=True).convert("3", None, None) == 11


def test_open_max_clamps_to_next_integer_below():
    assert click.IntRange(max=0, max_open=True, clamp=True).convert("7", None, None) == -1


def test_both_open_clamps_inside():
    t = click.IntRange(0, 5, min_open=True, max_open=True, clamp=True)
    assert t.convert("9", None, None) == 4
    assert t.convert("-9", None, None) == 1


def test_closed_bounds_clamp_to_bound():
    t = click.IntRange(0, 5, clamp=True)
    assert t.convert("10", None, None) == 5
    assert t.convert("-1", None, None) == 0


def test_in_range_value_unchanged_when_open_and_clamped():
    assert click.IntRange(0, 5, min_open=True, max_open=True, clamp=True).convert("3", None, None) == 3


def test_open_clamp_through_an_option():
    @click.command()
    @click.option("--n", type=click.IntRange(1, 10, min_open=True, clamp=True))
    def cli(n):
        click.echo(n)

    result = CliRunner().invoke(cli, ["--n", "0"])
    assert result.exit_code == 0
    assert result.output.strip() == "2"


def test_float_closed_clamp_unchanged():
    assert click.FloatRange(0.5, clamp=True).convert("-0.0", None, None) == 0.5
