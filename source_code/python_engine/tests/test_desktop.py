import sqlite3
from types import SimpleNamespace

import pytest

from storage_manager import StorageManager


@pytest.fixture
def desktop(monkeypatch, tmp_path):
    monkeypatch.setenv("LOCALAPPDATA", str(tmp_path))
    import gui_app

    monkeypatch.setattr(gui_app, "APPDATA_DIR", str(tmp_path))
    calls = []
    worker = SimpleNamespace(dispatch_async=calls.append, abort_flag=False)
    monkeypatch.setattr(gui_app, "BrowserWorker", lambda api: worker)
    api = gui_app.API()
    api._update_state(user_id="99", logged_in=True)
    data = gui_app.build_scan_data([
        {"id": "1", "username": "alice"}, {"id": "1", "username": "alice"},
        {"id": 2, "username": "bob"}, {"id": "3", "username": "coral"}
    ], [{"id": "3", "username": "coral"}], [])
    api._publish_scan(dict(data, owner="99"))
    return api, calls


def test_bridge_and_scan_summary(desktop):
    api, calls = desktop
    assert not calls
    assert all(callable(getattr(api, k)) for k in dir(api) if not k.startswith("_"))
    assert api.get_app_state()["can_review"]
    result = api.get_scan_results()
    assert "following" not in result and "followers" not in result
    assert result["following_count"] == 3 and result["mutual_count"] == 1
    assert [u["username"] for u in result["non_followers"]] == ["alice", "bob"]
    api._remove_unfollowed_from_cache("1")
    assert api.get_app_state()["scan_revision"] == 2
    assert api.get_scan_results()["non_followers_count"] == 1


def test_no_unreviewed_protected_or_duplicate_targets(desktop):
    api, calls = desktop
    api.sync_whitelist([{"id": "Alice", "username": "Alice"}])
    assert api._storage.enqueue_targets([{"id": "1", "username": "alice"}]) == 0
    bob = {"id": "2", "username": "bob"}
    rejected = [{"id": "1", "username": "alice"}, {"id": "3", "username": "coral"},
                {"id": "2", "username": "stale"}, {"id": "9", "username": "other"}]
    assert api.request_unfollow_batch(rejected)["status"] == "all_skipped"
    assert not calls and not api.get_queue_list()
    result = api.request_unfollow_batch([*rejected, bob, bob])
    assert result["queued"] == 1 and len(calls) == 1
    assert api.request_scan()["status"] == api.request_unfollow_batch([bob])["status"] == "busy"
    assert [u["username"] for u in api.get_queue_list()] == ["bob"]
    assert api.remove_from_whitelist("1", "alice")["status"] == "ok"


def test_changing_account_or_scan_error_invalidates_actions(desktop):
    api, calls = desktop
    rows = api.get_scan_results()["non_followers"]
    api._update_state(user_id="42")
    assert api.request_unfollow_batch(rows)["status"] == "scan_required"
    api._update_state(user_id="99", scan_error="failed")
    assert not api.get_app_state()["can_review"]
    assert api.request_unfollow_batch(rows)["status"] == "scan_required"
    assert api.get_scan_results()["non_followers"] == rows and not calls


def test_existing_database_upgrade_and_atomic_save(tmp_path):
    path = tmp_path / "old.db"
    with sqlite3.connect(path) as conn:
        conn.execute("CREATE TABLE scan_snapshots (snapshot_type TEXT, user_id TEXT, username TEXT, full_name TEXT, avatar_url TEXT)")
        conn.execute("INSERT INTO scan_snapshots VALUES ('following', '1', 'alice', '', '')")
    conn.close()
    store = StorageManager(path)
    assert store.get_last_scan_snapshot("following")[0]["username"] == "alice"
    with pytest.raises(AttributeError):
        store.save_snapshots(following=[], followers=[None])
    assert store.get_last_scan_snapshot("following")[0]["username"] == "alice"
    store.save_snapshots(following=[{"id": "2", "username": "bob", "is_verified": True}], followers=[])
    assert store.get_last_scan_snapshot("following")[0]["is_verified"]
    store.remove_following("2")
    assert not store.get_last_scan_snapshot("following")


def test_history_sorted_by_insertion_not_user_id(tmp_path):
    store = StorageManager(tmp_path / "db")
    store.record_history("99", "first", "success")
    store.record_history("1", "second", "success")
    assert store.get_audit_history(1)[0]["username"] == "second"


def test_quota_survives_clearing_visible_history(desktop):
    api, _ = desktop
    api._storage.record_history("2", "bob", "success")
    api._storage.record_history("3", "other", "failed")
    assert api.clear_history()["success"] and not api.get_history()
    assert api.get_app_state()["daily_count"] == 1
    api.clear_history()
    assert api.get_24h_unfollow_count() == 1


def test_diff_is_scoped_to_same_account(tmp_path):
    store = StorageManager(tmp_path / "db")
    store.save_snapshots(followers=[{"id": "1", "username": "bob"}], owner="99")
    assert store.compute_diff([], owner="100") == []
    assert store.compute_diff([], owner="99")[0]["username"] == "bob"
