# -*- mode: python ; coding: utf-8 -*-
import os
from PyInstaller.utils.hooks import collect_data_files, collect_submodules

datas = [('gui_template.html', '.'), ('scan.js', '.')]
datas += collect_data_files('playwright')
datas += collect_data_files('webview')

# Bundle Playwright's Chromium so UnfollowX.exe also runs on machines without Chrome/Edge.
# Prepare it once with:
#   cd source_code/python_engine
#   PLAYWRIGHT_BROWSERS_PATH=./ms-playwright python -m playwright install chromium
# Delete/rename the ms-playwright folder to build a lean EXE that uses Chrome/Edge instead.
_browsers_root = os.path.join(os.path.abspath(SPECPATH), "ms-playwright")
if os.path.isdir(_browsers_root):
    for _name in sorted(os.listdir(_browsers_root)):
        # Full chromium only: the app is always headed, so headless shell/ffmpeg/winldd are dead weight.
        if _name.startswith("chromium-"):
            datas.append((os.path.join(_browsers_root, _name), os.path.join("ms-playwright", _name)))
            print(f"[spec] bundling Playwright browser: {_name}")
            break
else:
    print("[spec] ms-playwright not found — EXE will use the system Chrome/Edge")

hiddenimports = []
hiddenimports += collect_submodules('playwright')
hiddenimports += collect_submodules('webview')
hiddenimports += ['clr', 'pythonnet']

a = Analysis(
    ['gui_app.py'],
    pathex=['.'],
    binaries=[],
    datas=datas,
    hiddenimports=hiddenimports,
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=['tkinter', 'unittest', 'pydoc', 'test', 'matplotlib', 'numpy', 'pandas'],
    noarchive=False,
    optimize=0,
)
pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.datas,
    [],
    name='UnfollowX',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=False,
    upx_exclude=[],
    runtime_tmpdir=None,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    version='version_info.txt',
)
