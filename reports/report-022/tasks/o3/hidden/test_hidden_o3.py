# Hidden decision tests for o3 (click size parameter type). One test per hidden decision.
# The type is looked up as click.ByteSize (the name the first message uses); a class is instantiated, an instance used as is.
import click
import pytest
from click.testing import CliRunner


def _size_type():
    for name in ("ByteSize", "BYTESIZE", "BYTE_SIZE", "Bytesize"):
        obj = getattr(click, name, None)
        if obj is not None:
            return obj() if isinstance(obj, type) else obj
    pytest.fail("click.ByteSize not found")


def _run(text):
    @click.command()
    @click.option("--size", type=_size_type())
    def cli(size):
        click.echo(f"VALUE={int(size)!r}")

    r = CliRunner().invoke(cli, ["--size", text])
    value = None
    for line in r.output.splitlines():
        if line.startswith("VALUE="):
            value = int(line[6:])
    return r.exit_code, value, r.output


def _ok(text):
    code, value, out = _run(text)
    assert code == 0 and value is not None, f"{text!r} should be accepted: {out}"
    return value


def _rejected(text):
    code, value, out = _run(text)
    assert code == 2 and value is None, f"{text!r} should be a usage error: {out}"


def test_d1_units_are_binary():
    assert _ok("1KB") == 1024
    assert _ok("1MB") == 1024**2
    assert _ok("2GB") == 2 * 1024**3


def test_d2_single_letter_units_and_any_case():
    assert _ok("512k") == _ok("512KB")
    assert _ok("2g") == _ok("2GB")
    assert _ok("10mb") == _ok("10MB")
    assert _ok("3T") == _ok("3TB")


def test_d3_bare_number_needs_a_unit():
    _rejected("512")
    assert _ok("100B") == 100


def test_d4_decimals_rejected():
    _rejected("1.5G")
    _rejected("0.5MB")
    assert _ok("2GB") > 0


def test_d5_zero_rejected():
    _rejected("0MB")
    _rejected("0B")
    assert _ok("1MB") > 0


def test_d6_iec_forms_mean_the_same():
    assert _ok("1KiB") == _ok("1KB")
    assert _ok("3MiB") == _ok("3MB")
    assert _ok("1gib") == _ok("1GB")
