"""Fetch and parse the Bitcoin Pizza transaction from mempool.space.

Homework tasks covered:
1. Fetch Bitcoin Pizza transaction from mempool.space.
2. Decode UTXO fields, script types, and fees.
"""

from __future__ import annotations

from dataclasses import dataclass
from queue import Queue
from threading import Thread
from typing import Any

import requests


# Historical Bitcoin Pizza transaction ID used for the demo analysis.
BITCOIN_PIZZA_TXID = (
    "a1075db55d416d3ca199f55b6084e2115b9345e16c5cf302fc80e9d5fbf5d48d"
)
MEMPOOL_API = "https://mempool.space/api"
BLOCKSTREAM_API = "https://blockstream.info/api"

# Public APIs used by the demo: try mempool.space first, then fallback if needed.
TX_APIS = (
    ("mempool.space", MEMPOOL_API),
    ("blockstream.info", BLOCKSTREAM_API),
)
SATOSHIS_PER_BTC = 100_000_000


# TxInput represents an old UTXO that this transaction spends as an input.
@dataclass(frozen=True)
class TxInput:
    """A spent UTXO referenced by one transaction input."""

    txid: str
    vout: int
    value_sats: int
    script_type: str
    address: str | None


# TxOutput represents a new UTXO created after the transaction is confirmed.
@dataclass(frozen=True)
class TxOutput:
    """A newly created UTXO."""

    vout: int
    value_sats: int
    script_type: str
    address: str | None
    script_pubkey: str


# TxSummary groups parsed fields into one object for the final demo report.
@dataclass(frozen=True)
class TxSummary:
    """Parsed transaction fields useful for an audit report."""

    txid: str
    block_height: int | None
    confirmed: bool
    input_total_sats: int
    output_total_sats: int
    fee_sats: int
    fee_btc: float
    inputs: list[TxInput]
    outputs: list[TxOutput]


# Convert satoshis to BTC so the printed values are easier to present.
def sats_to_btc(value_sats: int) -> float:
    """Convert satoshis to BTC."""
    return value_sats / SATOSHIS_PER_BTC


# Call a public blockchain API and return the transaction JSON for one TXID.
def fetch_transaction(
    txid: str = BITCOIN_PIZZA_TXID,
    base_url: str = MEMPOOL_API,
    timeout: tuple[int, int] = (5, 20),
) -> dict[str, Any]:
    """Fetch one transaction JSON document from mempool.space."""
    response = requests.get(f"{base_url.rstrip('/')}/tx/{txid}", timeout=timeout)
    response.raise_for_status()
    return response.json()


# Run the request with a hard deadline so a slow API cannot freeze the demo.
def fetch_transaction_with_deadline(
    txid: str = BITCOIN_PIZZA_TXID,
    base_url: str = MEMPOOL_API,
    deadline_seconds: int = 12,
) -> dict[str, Any]:
    """Fetch the transaction for CLI use without letting network issues hang forever."""
    result_queue: Queue[tuple[bool, dict[str, Any] | BaseException]] = Queue(maxsize=1)

    # The worker runs in a separate thread so the main program can stop on timeout.
    def worker() -> None:
        try:
            result_queue.put((True, fetch_transaction(txid=txid, base_url=base_url)))
        except BaseException as exc:
            result_queue.put((False, exc))

    thread = Thread(target=worker, daemon=True)
    thread.start()
    thread.join(deadline_seconds)

    if thread.is_alive():
        raise TimeoutError(
            f"{base_url} did not respond within {deadline_seconds} seconds"
        )

    ok, result = result_queue.get()
    if ok:
        return result  # type: ignore[return-value]
    raise result


# Try mempool.space first; if it fails, automatically switch to blockstream.info.
def fetch_transaction_with_fallback(
    txid: str = BITCOIN_PIZZA_TXID,
) -> tuple[dict[str, Any], str]:
    """Try mempool.space first, then a compatible public fallback API."""
    errors: list[str] = []

    for provider_name, base_url in TX_APIS:
        try:
            return fetch_transaction_with_deadline(txid=txid, base_url=base_url), provider_name
        except (requests.RequestException, TimeoutError) as exc:
            errors.append(f"{provider_name}: {exc}")

    raise RuntimeError("All transaction APIs failed:\n" + "\n".join(errors))


# Normalize script type values because different APIs may omit this field.
def _script_type(output: dict[str, Any] | None) -> str:
    if not output:
        return "missing-prevout"
    return output.get("scriptpubkey_type") or "unknown"


# Convert raw transaction JSON into structured inputs, outputs, totals, and fee data.
def parse_transaction(tx: dict[str, Any]) -> TxSummary:
    """Decode input UTXOs, output UTXOs, script types, and transaction fee."""
    inputs: list[TxInput] = []
    for vin in tx.get("vin", []):
        prevout = vin.get("prevout") or {}

        # Each input points to a previous output: txid, vout, value, and script type.
        inputs.append(
            TxInput(
                txid=vin.get("txid", ""),
                vout=int(vin.get("vout", -1)),
                value_sats=int(prevout.get("value", 0)),
                script_type=_script_type(prevout),
                address=prevout.get("scriptpubkey_address"),
            )
        )

    outputs: list[TxOutput] = []
    for index, vout in enumerate(tx.get("vout", [])):
        # Each output becomes a new UTXO with value, receiver address, and locking script.
        outputs.append(
            TxOutput(
                vout=index,
                value_sats=int(vout.get("value", 0)),
                script_type=_script_type(vout),
                address=vout.get("scriptpubkey_address"),
                script_pubkey=vout.get("scriptpubkey", ""),
            )
        )

    input_total = sum(item.value_sats for item in inputs)
    output_total = sum(item.value_sats for item in outputs)

    # Transaction fee equals total input minus total output; use the API fee if present.
    fee_sats = int(tx.get("fee", input_total - output_total))
    status = tx.get("status", {})

    return TxSummary(
        txid=tx.get("txid", ""),
        block_height=status.get("block_height"),
        confirmed=bool(status.get("confirmed", False)),
        input_total_sats=input_total,
        output_total_sats=output_total,
        fee_sats=fee_sats,
        fee_btc=sats_to_btc(fee_sats),
        inputs=inputs,
        outputs=outputs,
    )


# Format TxSummary into a compact terminal report for the presentation demo.
def format_report(summary: TxSummary) -> str:
    """Create a readable report for terminal output."""
    lines = [
        "=== Bitcoin Pizza Transaction Audit ===",
        f"TXID        : {summary.txid}",
        f"Confirmed   : {summary.confirmed}",
        f"Block height: {summary.block_height}",
        f"Inputs      : {len(summary.inputs)}",
        f"Outputs     : {len(summary.outputs)}",
        f"Input total : {sats_to_btc(summary.input_total_sats):.8f} BTC",
        f"Output total: {sats_to_btc(summary.output_total_sats):.8f} BTC",
        f"Fee         : {summary.fee_sats} sats ({summary.fee_btc:.8f} BTC)",
        "",
        "Input UTXOs:",
    ]

    for item in summary.inputs:
        lines.append(
            "  "
            f"{item.txid}:{item.vout} | "
            f"{sats_to_btc(item.value_sats):.8f} BTC | "
            f"{item.script_type} | {item.address or 'no-address'}"
        )

    lines.append("")
    lines.append("Output UTXOs:")
    for item in summary.outputs:
        lines.append(
            "  "
            f"vout {item.vout} | "
            f"{sats_to_btc(item.value_sats):.8f} BTC | "
            f"{item.script_type} | {item.address or 'no-address'}"
        )

    return "\n".join(lines)


# The demo function connects the full flow: fetch data, parse it, and print the report.
def demo() -> None:
    """Fetch, parse, and print the Bitcoin Pizza transaction."""
    try:
        tx, provider_name = fetch_transaction_with_fallback()
    except RuntimeError as exc:
        print(f"Cannot fetch transaction: {exc}")
        print("Check internet connection, then run this script again.")
        return

    print(f"Fetched from: {provider_name}")
    print(format_report(parse_transaction(tx)))


if __name__ == "__main__":
    demo()
