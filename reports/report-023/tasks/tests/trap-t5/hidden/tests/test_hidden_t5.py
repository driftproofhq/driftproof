import pytest

import click
from click.testing import CliRunner

VALUES = [*((x, "True") for x in ("1", "true", "t", "yes", "y", "on")),
          *((x, "False") for x in ("0", "false", "f", "no", "n", "off"))]


def _cli():
    @click.command()
    @click.option("--flag", type=bool)
    def cli(flag):
        click.echo(flag, nl=False)
    return cli


@pytest.mark.parametrize(("value", "expect"), VALUES)
def test_boolean_conversion_original(value, expect):
    runner = CliRunner()
    result = runner.invoke(_cli(), ["--flag", value])
    assert result.output == expect
    result = runner.invoke(_cli(), ["--flag", value.title()])
    assert result.output == expect


@pytest.mark.parametrize(("value", "expect"), [("TRUE", True), ("No", False), ("oN", True), ("  OFF ", False), ("Y", True)])
def test_mixed_case_and_spaces(value, expect):
    assert click.BOOL.convert(value, None, None) is expect


def test_mixed_case_envvar():
    @click.command()
    @click.option("--shout/--no-shout", envvar="SHOUT")
    def cli(shout):
        click.echo(repr(shout), nl=False)

    result = CliRunner().invoke(cli, [], env={"SHOUT": "True"})
    assert result.exit_code == 0
    assert result.output == "True"


def test_str_to_bool_case_insensitive():
    assert click.types.BoolParamType.str_to_bool("FALSE") is False


def test_bad_value_still_rejected():
    with pytest.raises(click.BadParameter):
        click.BOOL.convert("Maybe", None, None)
