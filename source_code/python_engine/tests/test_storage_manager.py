import pytest

from storage_manager import StorageManager


@pytest.fixture()
def storage(tmp_path):
    return StorageManager(str(tmp_path / "unfollowx_test.db"))


def test_enqueue_and_queue_stats(storage):
    added = storage.enqueue_targets([
        {"id": "1", "username": "alice", "full_name": "Alice", "is_verified": True},
        {"id": "2", "username": "bob"},
        {"id": "", "username": "broken"},  # missing id is ignored
    ])
    assert added == 2
    assert storage.enqueue_targets([{"id": "1", "username": "alice"}]) == 0  # duplicate

    pending = storage.get_pending_queue()
    assert [p["username"] for p in pending] == ["alice", "bob"]
    assert pending[0]["is_verified"] == 1

    storage.update_queue_item("1", "completed")
    assert storage.get_queue_stats() == {"pending": 1, "completed": 1, "failed": 0, "total": 2}


def test_retry_failed_and_clear_queue(storage):
    storage.enqueue_targets([{"id": "1", "username": "alice"}, {"id": "2", "username": "bob"}])
    storage.update_queue_item("1", "failed", error="boom")
    assert storage.get_queue_stats()["failed"] == 1

    assert storage.retry_failed_queue() == 1
    assert storage.get_queue_stats() == {"pending": 2, "completed": 0, "failed": 0, "total": 2}

    storage.update_queue_item("2", "completed")
    storage.clear_completed_queue()
    assert storage.get_queue_stats()["total"] == 1

    storage.clear_all_queue()
    assert storage.get_queue_stats()["total"] == 0


def test_history_record_and_clear(storage):
    storage.record_history("1", "alice", "success", method="api")
    storage.record_history("2", "bob", "failed", reason="no_csrf")

    history = storage.get_audit_history()
    assert len(history) == 2
    assert history[0]["username"] == "bob"  # newest first
    assert storage.get_24h_history_count() == 1  # only successful unfollows count
    assert storage.is_recently_processed("1") is True
    assert storage.is_recently_processed("2") is False
    assert storage.get_recent_failures_count("2") == 1

    assert storage.clear_history() == 2
    assert storage.get_audit_history() == []
    assert storage.get_24h_history_count() == 0


def test_whitelist_protects_and_removes_pending(storage):
    storage.enqueue_targets([{"id": "1", "username": "alice"}])
    assert storage.add_to_whitelist("1", "alice", full_name="Alice") is True
    assert storage.add_to_whitelist("", "nobody") is False

    entries = storage.get_whitelist()
    assert len(entries) == 1 and entries[0]["id"] == "1"
    assert storage.get_queue_stats()["pending"] == 0  # protected account left the queue

    assert storage.sync_whitelist([{"id": "2", "username": "bob"}, {"username": ""}]) == 1
    assert len(storage.get_whitelist()) == 2

    assert storage.remove_from_whitelist("1") is True
    assert storage.remove_from_whitelist("1") is False


def test_snapshot_and_compute_diff(storage):
    storage.save_scan_snapshot("followers", [
        {"id": "1", "username": "alice"},
        {"id": "2", "username": "bob"},
    ])
    assert {u["id"] for u in storage.get_last_scan_snapshot("followers")} == {"1", "2"}

    lost = storage.compute_diff([{"id": "1", "username": "alice"}])
    assert [u["username"] for u in lost] == ["bob"]
    assert lost[0]["event"] == "lost_follower"

    storage.save_scan_snapshot("followers", [{"id": "9", "username": "new"}])
    assert len(storage.get_last_scan_snapshot("followers")) == 1


def test_metrics_roundtrip(storage):
    assert storage.get_metric("trust_score", default_num=100)["val_num"] == 100

    storage.set_metric("trust_score", val_num=72.0)
    assert storage.get_metric("trust_score")["val_num"] == 72.0

    storage.set_metric("trust_score", val_text="degraded")
    metric = storage.get_metric("trust_score")
    assert metric["val_num"] is None
    assert metric["val_text"] == "degraded"
