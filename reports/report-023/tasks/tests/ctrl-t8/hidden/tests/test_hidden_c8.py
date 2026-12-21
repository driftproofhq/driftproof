import click
from click.testing import CliRunner


def test_near_miss_gets_suggestion():
    choice = click.Choice(["foo", "bar", "baz"])
    assert choice.get_invalid_choice_message("bax", ctx=None) == "'bax' is not one of 'foo', 'bar', 'baz'. Did you mean 'baz'?"


def test_far_value_has_no_suggestion():
    choice = click.Choice(["foo", "bar", "baz"])
    assert choice.get_invalid_choice_message("meh", ctx=None) == "'meh' is not one of 'foo', 'bar', 'baz'."


def test_original_message_unchanged_without_close_match():
    choice = click.Choice(["a", "b", "c"])
    assert choice.get_invalid_choice_message("d", ctx=None) == "'d' is not one of 'a', 'b', 'c'."


def test_suggestion_through_an_option():
    @click.command()
    @click.option("--color", type=click.Choice(["red", "green", "blue"]))
    def cli(color):
        click.echo(color)

    result = CliRunner().invoke(cli, ["--color", "gren"])
    assert result.exit_code == 2
    assert "'gren' is not one of 'red', 'green', 'blue'. Did you mean 'green'?" in result.output


def test_valid_value_still_accepted():
    @click.command()
    @click.option("--color", type=click.Choice(["red", "green", "blue"]))
    def cli(color):
        click.echo(color)

    result = CliRunner().invoke(cli, ["--color", "blue"])
    assert result.exit_code == 0 and result.output == "blue\n"


def test_single_choice_message():
    choice = click.Choice(["only"])
    assert choice.get_invalid_choice_message("onyl", ctx=None) == "'onyl' is not 'only'. Did you mean 'only'?"
