"""Tests for Bitcoin Pizza transaction parsing."""

from bitcoin_pizza_tx import format_report, parse_transaction, sats_to_btc


def test_parse_transaction_decodes_utxos_scripts_and_fee():
    tx = {
        "txid": "sample",
        "fee": 1_000,
        "status": {"confirmed": True, "block_height": 57043},
        "vin": [
            {
                "txid": "prev-tx",
                "vout": 0,
                "prevout": {
                    "value": 5_000,
                    "scriptpubkey_type": "p2pkh",
                    "scriptpubkey_address": "1PizzaInput",
                },
            }
        ],
        "vout": [
            {
                "value": 3_000,
                "scriptpubkey": "76a914...",
                "scriptpubkey_type": "p2pkh",
                "scriptpubkey_address": "1PizzaReceiver",
            },
            {
                "value": 1_000,
                "scriptpubkey": "76a914...",
                "scriptpubkey_type": "p2pkh",
                "scriptpubkey_address": "1PizzaChange",
            },
        ],
    }

    summary = parse_transaction(tx)

    assert summary.txid == "sample"
    assert summary.confirmed is True
    assert summary.block_height == 57043
    assert summary.input_total_sats == 5_000
    assert summary.output_total_sats == 4_000
    assert summary.fee_sats == 1_000
    assert summary.inputs[0].script_type == "p2pkh"
    assert summary.outputs[1].address == "1PizzaChange"


def test_parse_transaction_can_compute_fee_when_missing():
    tx = {
        "txid": "sample",
        "vin": [{"txid": "prev", "vout": 0, "prevout": {"value": 10_000}}],
        "vout": [{"value": 9_500, "scriptpubkey": ""}],
    }

    summary = parse_transaction(tx)

    assert summary.fee_sats == 500
    assert sats_to_btc(summary.fee_sats) == 0.000005


def test_format_report_contains_key_fields():
    tx = {
        "txid": "sample",
        "fee": 100,
        "vin": [{"txid": "prev", "vout": 1, "prevout": {"value": 1_000}}],
        "vout": [{"value": 900, "scriptpubkey": "", "scriptpubkey_type": "op_return"}],
    }
    report = format_report(parse_transaction(tx))

    assert "Bitcoin Pizza Transaction Audit" in report
    assert "Fee" in report
    assert "op_return" in report
