# -*- mode: python ; coding: utf-8 -*-
import os
from PyInstaller.utils.hooks import collect_data_files, collect_submodules

datas = [('ui', 'ui'), ('scan.js', '.')]
datas += collect_data_files('playwright')
datas += collect_data_files('webview')

# Default builds use the installed Chrome/Edge. Chromium is opt-in for portable builds.
if os.environ.get("UNFOLLOWX_BUNDLE_CHROMIUM") == "1":
    root = os.path.join(SPECPATH, "ms-playwright")
    browser = next(name for name in os.listdir(root) if name.startswith("chromium-"))
    datas.append((os.path.join(root, browser), os.path.join("ms-playwright", browser)))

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
    icon='app.ico',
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
