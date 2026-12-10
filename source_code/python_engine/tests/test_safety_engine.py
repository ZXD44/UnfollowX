import pytest

from safety_engine import SafetyEngine
from storage_manager import StorageManager


@pytest.fixture()
def engine(tmp_path):
    return SafetyEngine(StorageManager(str(tmp_path / "safety.db")))


def test_defaults(engine):
    assert engine.trust_score == 100
    assert engine.get_daily_quota() == 50
    assert engine.get_daily_quota(is_warmup=True) == 8
    assert engine.is_in_cooldown() is False
    assert engine.get_remaining_cooldown() == 0


def test_rate_limit_penalty_and_cooldown(engine):
    result = engine.evaluate_threat(429, "")
    assert result["threat_level"] == "rate_limit"
    assert result["penalty"] == 35
    assert engine.trust_score == 65
    assert engine.is_in_cooldown() is True
    assert result["cooldown_seconds"] > 0
    assert result["is_critical"] is False  # one failure at trust 65 is not critical


def test_checkpoint_is_critical(engine):
    result = engine.evaluate_threat(200, '{"message":"checkpoint_required"}')
    assert result["threat_level"] == "checkpoint"
    assert result["penalty"] == 60
    assert result["is_critical"] is True
    assert engine.trust_score == 40


def test_safe_response_recovers_trust(engine):
    engine.evaluate_threat(429, "")
    engine.evaluate_threat(200, "ok")
    assert engine.trust_score == 66
    assert engine.consecutive_fails == 0


def test_adaptive_delay_stays_inside_mode_bounds(engine):
    for _ in range(25):
        assert 30.0 <= engine.get_adaptive_delay("ultimate_safe") <= 50.0
        assert 3.5 <= engine.get_adaptive_delay("turbo_fast") <= 7.5
        assert 8.0 <= engine.get_adaptive_delay("fast") <= 16.0
        assert 18.0 <= engine.get_adaptive_delay("stealth_balanced") <= 32.0


def test_low_trust_slows_delays_and_lowers_quota(engine):
    engine.trust_score = 25
    assert engine.get_daily_quota() == 15
    # 30-50s scaled by 1/sqrt(0.25) = 2x
    assert 60.0 <= engine.get_adaptive_delay("ultimate_safe") <= 100.0


def test_state_survives_restart(tmp_path):
    db_path = str(tmp_path / "persist.db")
    first = SafetyEngine(StorageManager(db_path))
    first.evaluate_threat(429, "")

    second = SafetyEngine(StorageManager(db_path))
    assert second.trust_score == first.trust_score
    assert second.is_in_cooldown() is True
