"""Lightweight sanity checks for DiDixCZAR storefront assets & structure."""

from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def test_required_storefront_files_exist() -> None:
    for rel in ("index.html", "css/styles.css", "js/data.js", "js/app.js", "README.md", "LICENSE"):
        assert (ROOT / rel).is_file(), f"Missing {rel}"


def test_html_links_match_local_assets_and_cms_controls() -> None:
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    for token in (
        'href="css/styles.css"',
        'src="js/data.js"',
        'src="js/app.js"',
        'id="adminDrawer"',
        'id="cartDrawer"',
        'id="cashForm"',
        'id="resourcesForm"',
        'id="categoryForm"',
        'id="productForm"',
        "DiDixCZAR",
    ):
        assert token in html, f"Expected {token} in index.html"
