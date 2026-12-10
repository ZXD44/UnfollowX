"""
UnfollowX Windows Desktop Notification Helper
Uses PowerShell balloon / toast natively without third-party dependencies.
"""

import os
import subprocess
import threading

# Text is handed over through environment variables: no quote escaping needed and
# non-ASCII (Thai) text survives the Windows command line intact.
_PS_SCRIPT = (
    "[reflection.assembly]::loadwithpartialname('System.Windows.Forms') | Out-Null; "
    "[reflection.assembly]::loadwithpartialname('System.Drawing') | Out-Null; "
    "$notify = New-Object System.Windows.Forms.NotifyIcon; "
    "$notify.Icon = [System.Drawing.SystemIcons]::Information; "
    "$notify.Visible = $True; "
    "$notify.ShowBalloonTip(5000, $env:UFX_TITLE, $env:UFX_MSG, "
    "[System.Windows.Forms.ToolTipIcon]::Info); "
    "Start-Sleep -Seconds 6; "
    "$notify.Dispose()"
)


def show_desktop_notification(title, message):
    def _run():
        try:
            env = os.environ.copy()
            env["UFX_TITLE"] = str(title)[:120]
            env["UFX_MSG"] = str(message)[:250]
            subprocess.run(
                ["powershell", "-NoProfile", "-NonInteractive", "-WindowStyle", "Hidden",
                 "-Command", _PS_SCRIPT],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                timeout=12,
                env=env,
            )
        except Exception:
            pass

    threading.Thread(target=_run, daemon=True).start()
