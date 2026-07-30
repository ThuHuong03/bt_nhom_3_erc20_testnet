"""Tests for fintech_audit module."""

from fintech_audit import MerkleTree, SettlementBatch, verify_proof


def test_merkle_tree_8_transactions():
    txs = [f"tx{i}" for i in range(1, 9)]
    tree = MerkleTree(txs)

    assert tree.root is not None
    assert len(tree.leaves) == 8
    assert len(tree.tree) == 4  # 8 -> 4 -> 2 -> 1


def test_inclusion_proof_and_verify():
    txs = [f"tx{i}" for i in range(1, 9)]
    tree = MerkleTree(txs)

    target_index = 2
    proof = tree.generate_proof(target_index)

    assert len(proof) == 3
    assert verify_proof("tx3", proof, tree.root) is True
    assert verify_proof("tx_fake", proof, tree.root) is False


def test_hash_linked_batches():
    batch1 = SettlementBatch("0", ["A->B: 100", "C->D: 50"])
    batch2 = SettlementBatch(batch1.batch_hash, ["E->F: 200"])
    batch3 = SettlementBatch(batch2.batch_hash, ["G->H: 300"])

    assert batch2.previous_batch_hash == batch1.batch_hash
    assert batch3.previous_batch_hash == batch2.batch_hash

    tampered = SettlementBatch("0", ["A->B: 999999", "C->D: 50"])
    assert tampered.batch_hash != batch1.batch_hash
