"""Tests for Merkle Sum Tree proof of reserve."""

import pytest

from stablecoin_reserve import (
    Account,
    MerkleSumTree,
    is_solvent,
    verify_account_proof,
)


def test_merkle_sum_tree_root_commits_to_total_liability():
    accounts = [
        Account("alice", 100),
        Account("bob", 200),
        Account("carol", 300),
    ]
    tree = MerkleSumTree(accounts)

    assert tree.root.total == 600
    assert tree.root.hash


def test_account_proof_accepts_valid_account_and_rejects_tamper():
    accounts = [
        Account("alice", 250),
        Account("bob", 350),
        Account("carol", 150),
        Account("david", 250),
    ]
    tree = MerkleSumTree(accounts)
    proof = tree.generate_proof(1)

    assert verify_account_proof(accounts[1], proof, tree.root.hash, tree.root.total)

    tampered_bob = Account("bob", 700)
    assert not verify_account_proof(tampered_bob, proof, tree.root.hash, tree.root.total)


def test_solvency_detects_insufficient_reserves_after_tamper():
    original_total = 1_000
    reserve_assets = 1_000
    tampered_total = 1_350

    assert is_solvent(reserve_assets, original_total)
    assert not is_solvent(reserve_assets, tampered_total)


def test_invalid_accounts_are_rejected():
    with pytest.raises(ValueError):
        MerkleSumTree([])

    with pytest.raises(ValueError):
        MerkleSumTree([Account("bad", -1)])
