"""Shops in the finished demo the way a customer and a manager would. Needs Playwright and Chrome.

    DEMO=1 BASE_PATH=/DiDixCZAR npm run build && mkdir site && cp -r out site/DiDixCZAR && python tests/browser.py site
"""
import functools, http.server, re, shutil, sys, threading
from playwright.sync_api import expect, sync_playwright


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=sys.argv[1]))
threading.Thread(target=srv.serve_forever, daemon=True).start()
HOME = f"http://127.0.0.1:{srv.server_port}/DiDixCZAR/"
PAGES = ["", "shop/", "orders/", "checkout/", "manage/", *(f"p/{s}/" for s in ("apex-urban-runner", "stealth-leather-loafer", "thermal-core-hoodie", "ridge-puffer-jacket", "kids-soft-knit-set", "cozy-baby-romper", "utility-canvas-tote", "cryo-steel-flask"))]
add = lambda g: g.get_by_role("button", name="Add to bag").first.click()


def every_page_fits(new):
    for width in (360, 768, 1440):
        g = new(width, 800)
        for page in PAGES:
            g.goto(HOME + page); expect(g.locator("h1")).to_have_count(1); g.wait_for_timeout(150)
            wide = g.evaluate("[document.documentElement.scrollWidth, document.documentElement.clientWidth]")
            assert wide[0] <= wide[1], f"/{page} scrolls sideways at {width}px: {wide}"


def the_runner_is_live_3d(new):
    g = new(1280, 860); g.goto(HOME)
    canvas = g.locator("canvas[data-state]"); expect(canvas).to_have_attribute("data-state", "ready", timeout=60_000)
    g.wait_for_timeout(600); before = canvas.screenshot()
    g.locator("label[title=Coal]").click(); g.wait_for_timeout(600)
    assert canvas.screenshot() != before, "picking a colour repaints the shoe"
    expect(canvas).to_have_attribute("aria-label", re.compile("coal knit"))


def products_turn(new):
    g = new(1280, 860); g.goto(HOME + "p/thermal-core-hoodie/")
    spin = g.get_by_role("slider"); spin.focus(); g.keyboard.press("End")
    expect(spin).to_have_attribute("aria-valuetext", "back")


def panels_close_every_way(new):
    for width, opener in ((390, "Menu"), (390, "Open your bag"), (1280, "Open your bag")):
        g = new(width, 800); g.goto(HOME + "shop/")
        for way in ("cross", "escape", "outside"):
            g.get_by_role("button", name=re.compile(opener)).click(); panel = g.get_by_role("dialog"); expect(panel).to_be_visible(); g.wait_for_timeout(350)
            if way == "cross": panel.get_by_role("button", name="Close").click()
            elif way == "escape": g.keyboard.press("Escape")
            else: g.mouse.click(width - 6 if opener == "Menu" else 6, 400)
            expect(panel).to_have_count(0)


def a_customer_buys_a_hoodie(new):
    g = new(390, 844); g.goto(HOME + "p/thermal-core-hoodie/")
    add(g); expect(g.get_by_role("alert").filter(has_text="Choose a size")).to_be_visible()
    g.get_by_role("radio", name="L", exact=True).check(); add(g); bag = g.get_by_role("dialog")
    expect(bag.locator("[data-subtotal]")).to_have_text("৳1,650"); bag.get_by_role("link", name="Check out").click()
    g.get_by_role("radio", name=re.compile("Outside Dhaka")).check(); expect(g.locator("[data-total]")).to_have_text("৳1,780")
    g.get_by_role("button", name="Place order").click(); expect(g.get_by_text("Enter the name the rider should ask for.")).to_be_visible()
    g.get_by_label("Name").fill("Tania Rahman"); g.get_by_label("Mobile number").fill("০১৭১২৩৪৫৬৭৮"); g.get_by_label("Address").fill("House 4, Zindabazar, Sylhet")
    g.get_by_role("button", name="Place order").click(); g.wait_for_url("**/orders/?new=*")
    expect(g.locator("h1")).to_have_text("Thank you, Tania"); expect(g.locator("[data-order] [data-total]")).to_have_text("৳1,780"); expect(g.locator("[data-count]")).to_have_text("0")
    g.reload(); expect(g.locator("[data-order]")).to_have_count(1)


def the_manager_changes_the_store(new):
    g = new(1280, 900); g.goto(HOME + "manage/"); save = lambda: g.get_by_role("button", name="Save changes").click(); tab = lambda name: g.get_by_role("tab", name=name).click()
    g.get_by_label("Sale price").fill("9999"); save(); expect(g.get_by_role("status")).to_contain_text("must be lower than its price")
    g.get_by_label("Sale price").fill("2000"); g.get_by_role("button", name="Add a product").click(); g.get_by_label("Name").fill("Rain Cape"); g.get_by_label("Price", exact=True).fill("1250")
    tab("Types"); g.get_by_label("New type").fill("Rain gear"); g.get_by_role("button", name="Add type").click()
    tab("Cash and delivery"); g.get_by_label("Delivery inside Dhaka").fill("95"); tab("Words"); g.get_by_label("Headline on the home page").fill("Ready for the monsoon")
    save(); expect(g.get_by_role("status")).to_contain_text("Saved")
    g.goto(HOME); expect(g.locator("h1")).to_have_text("Ready for the monsoon"); expect(g.get_by_text("৳95", exact=True)).to_be_visible(); expect(g.get_by_text("৳2,000", exact=True).first).to_be_visible()
    g.goto(HOME + "shop/"); g.get_by_role("link", name="Rain Cape").last.click(); g.wait_for_url("**/item/?p=*"); expect(g.locator("h1")).to_have_text("Rain Cape")
    add(g); expect(g.get_by_role("dialog").locator("[data-subtotal]")).to_have_text("৳1,250")


def filters_live_in_the_address(new):
    g = new(1280, 900); g.goto(HOME + "shop/?type=Lifestyle"); cards = g.locator("article"); expect(cards).to_have_count(2)
    g.goto(HOME + "shop/"); g.get_by_label("Sort by").select_option("low"); g.wait_for_url("**sort=low"); expect(cards.first).to_contain_text("Utility Canvas Tote")
    g.locator("main").get_by_label("Search").fill("zzz"); expect(g.get_by_text("Nothing here matches")).to_be_visible(); g.get_by_role("button", name="Show everything").click(); expect(cards).to_have_count(8)


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which("google-chrome"), args=["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    problems = []

    def new(width, height):
        g = browser.new_context(viewport={"width": width, "height": height}, reduced_motion="reduce").new_page()
        g.on("pageerror", lambda e: problems.append(str(e)))
        g.on("response", lambda r: r.status >= 400 and problems.append(f"{r.status} {r.url}"))
        return g

    for check in (every_page_fits, the_runner_is_live_3d, products_turn, panels_close_every_way, a_customer_buys_a_hoodie, the_manager_changes_the_store, filters_live_in_the_address):
        check(new); print("ok  ", check.__name__.replace("_", " "), flush=True)
    assert not problems, problems
    browser.close()
