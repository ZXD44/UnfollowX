"""Headless UI checks. The bridge and all account records are synthetic."""

from pathlib import Path

import pytest
from playwright.sync_api import expect, sync_playwright

ENGINE = Path(__file__).resolve().parents[1]
BRIDGE = """
window.events = [];
const mock = {version:'1.1.0',logged_in:true,browser_ready:true,can_review:true,
    scan_revision:1,scan_has_data:true,daily_max:50,daily_count:47};
const users = Array.from({length:5000}, (_,i)=>({
    id:String(i+1),username:'whale_'+i,full_name:i===0?'น้ำขึ้นที่อ่าวไทย 🐋':'Name '+i,
    is_verified:i===1,is_private:i===2
}));
let saved = [users[0]], broken = true;
window.pywebview = {api:{
    get_app_state:()=>({...mock}),
    request_scan:()=>{
        mock.can_review = false;
        mock.scan_error = 'Incomplete data';
        return {status:'scanning_started'};
    },
    get_scan_results:()=>({following_count:5012,followers_count:12,mutual_count:12,
        non_followers:users,lost_followers:[{id:'7',username:'lost_whale'}]}),
    get_queue_list:()=>[], get_whitelist:()=>[...saved],
    add_to_whitelist:(id,username)=>{saved.push({id,username});return {status:'ok'}},
    remove_from_whitelist:id=>{saved=saved.filter(u=>u.id!==id);return {status:'ok'}},
    request_unfollow_batch:(targets,speed)=>{
        events.push({targets,speed});
        mock.is_unfollowing=true;
        return {status:'unfollow_started'};
    },
    stop_unfollow:()=>{mock.is_unfollowing=false;mock.unfollow_finished={success:0,failed:0,aborted:true}},
    ack_unfollow_finished:()=>{mock.unfollow_finished=null},
    import_export:()=>{if(broken){broken=false;return {status:'invalid_export'}}
        return {status:'ok',data:{non_followers:[{username:'imported'}]}}},
    get_history:()=>[{username:'demo',timestamp:'2026-12-30 10:00:00',status:'success'}],
    export_data:(rows,format,kind)=>{events.push({rows,format,kind});return {filepath:'C:\\\\งาน\\\\รายชื่อ.csv'}}
}};
"""


@pytest.fixture(scope="module")
def browser():
    with sync_playwright() as p:
        shell = next((ENGINE / "ms-playwright").glob("chromium_headless*/**/chrome-headless-shell.exe"), None)
        options = {"executable_path": str(shell)} if shell else {}
        instance = p.chromium.launch(**options)
        yield instance
        instance.close()


@pytest.fixture()
def page(browser):
    context = browser.new_context(viewport={"width": 1120, "height": 720})
    p = context.new_page()
    errors = []
    p.on("pageerror", lambda exc: errors.append(str(exc)))
    p.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    p.add_init_script(BRIDGE)
    p.goto((ENGINE / "ui/index.html").as_uri())
    expect(p.locator("#non_followers")).to_have_text("5,000")
    yield p
    context.close()
    assert not errors


def test_selection_filters_and_confirmation(page):
    expect(page.locator("#list .row")).to_have_count(80)
    expect(page.locator("#list .row").first.locator("input")).to_have_count(0)
    page.locator("#select").check()
    expect(page.locator("#list input:checked")).to_have_count(3)
    page.locator("#unfollow").click()
    expect(page.locator(".targets")).to_have_text("@whale_1 @whale_2 @whale_3")
    page.keyboard.press("Escape")
    assert not page.evaluate("window.events.length")
    page.locator("#search").fill("@WHALE_4999")
    expect(page.locator("#list .row")).to_have_count(1)
    expect(page.locator("#unfollow")).to_be_disabled()
    page.locator("#select").check()
    page.locator("#unfollow").click()
    page.locator("#confirm [value=yes]").click()
    expect(page.locator("#stop")).to_be_visible()
    assert page.evaluate("window.events") == [
        {"targets": [{"id": "5000", "username": "whale_4999"}], "speed": "ultimate_safe"}
    ]
    page.locator("#stop").click()
    expect(page.locator("#stop")).to_be_hidden()


def test_protect_history_and_recovery(page):
    page.locator("#filter").click()
    page.locator("[data-filter=verified]").click()
    expect(page.locator("#list .row")).to_have_count(1)
    page.locator("#list [data-action=protect]").click()
    expect(page.locator("[data-tab=protected] small")).to_have_text("2")
    page.locator("[data-tab=protected]").click()
    page.locator("#search").fill("น้ำขึ้น")
    expect(page.locator("#list .row")).to_have_count(1)
    expect(page.locator("#list .person b")).to_have_text("@whale_0")
    page.locator("#import").click()
    expect(page.locator("#toast")).to_contain_text("64 MB")
    expect(page.locator("#search")).to_have_value("น้ำขึ้น")
    page.locator("#import").click()
    expect(page.locator("#list .person b")).to_have_text("@imported")
    expect(page.locator("#bulk")).to_be_hidden()
    page.locator("#import").click()
    expect(page.locator("#non_followers")).to_have_text("5,000")
    page.locator("#history").click()
    expect(page.locator("#historyList")).to_contain_text("@demo")
    page.locator("#saveHistory").click()
    expect(page.locator("#toast")).to_have_text(r"C:\งาน\รายชื่อ.csv")
    page.locator("#erase").click()
    page.locator("#confirm [value=cancel]").click()
    expect(page.locator("#historyList")).to_contain_text("@demo")


def test_manual_names_and_layout(page):
    page.set_viewport_size({"width": 360, "height": 600})
    page.locator("#add").click()
    page.locator("#names").fill("@Ocean, ../bad")
    page.locator("#submit").click()
    expect(page.locator("#inputError")).not_to_be_empty()
    expect(page.locator("#names")).to_have_value("@Ocean, ../bad")
    page.locator("#names").fill("@Ocean, ocean\nOcean_2")
    page.locator("#submit").click()
    expect(page.locator("#list .row")).to_have_count(2)
    expect(page.locator("#bulk")).to_be_hidden()
    page.locator("#language").click()
    expect(page.locator("html")).to_have_attribute("lang", "en")
    for width in (360, 640, 980, 1120):
        page.set_viewport_size({"width": width, "height": 640})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator("#language").click()
    page.evaluate("document.body.style.zoom = 1.25")
    page.locator("#settings").click()
    expect(page.locator("#preferences")).to_be_visible()
    assert page.evaluate("document.querySelector('#preferences').scrollWidth <= document.querySelector('#preferences').clientWidth")
    page.keyboard.press("Escape")
    page.locator("[data-tab=lost]").click()
    expect(page.locator("#list")).to_contain_text("@lost_whale")
    expect(page.locator("#list [data-action=unfollow]")).to_have_count(0)


def test_partial_scan_never_replaces_the_last_result(page):
    page.locator("#connect").click()
    expect(page.locator("#notice")).to_contain_text("Incomplete data")
    expect(page.locator("#non_followers")).to_have_text("5,000")
    expect(page.locator("#bulk")).to_be_hidden()
    expect(page.locator("#connect")).to_be_enabled()


def test_scan_rejects_truncated_or_invalid_result(browser):
    context = browser.new_context()
    page = context.new_page()
    scan = (ENGINE / "scan.js").read_text(encoding="utf-8")
    for data in ({"status": "fail"}, {"users": [], "next_max_id": "more"}):
        page.evaluate("""data => {
            window.fetch = async () => new Response(JSON.stringify(data));
        }""", data)
        assert page.evaluate(scan, {"ds": "demo", "maxPages": 1}).get("error")
    context.close()
