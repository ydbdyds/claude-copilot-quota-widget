#!/usr/bin/env python3
# Fetch Anthropic's OFFICIAL Claude plan usage (the exact 5h/weekly/sonnet % the
# app shows) by reusing your logged-in claude.ai browser session.
#
# Why this works where /api/oauth/usage doesn't:
#   - claude.ai web API is a different endpoint with its own budget (not the
#     broken oauth one the Claude Code client saturates).
#   - It's behind Cloudflare, which fingerprints TLS (JA3) and blocks plain curl,
#     so we use curl_cffi to impersonate Chrome's TLS handshake.
#   - Auth = the browser's own cookies (sessionKey + cf_clearance), decrypted
#     from the Chromium cookie store with the key from the macOS Keychain.
#
# Output (stdout): {"five_hour":{...},"seven_day":{...},...}  or  {"error":"..."}
# Browser: env CLAUDE_COOKIE_BROWSER = edge|chrome (default: edge, then chrome).

import sys, os, json, hashlib, subprocess, sqlite3

HOME = os.path.expanduser("~")
BROWSERS = {
    "edge": {
        "db": f"{HOME}/Library/Application Support/Microsoft Edge/Default/Cookies",
        "service": "Microsoft Edge Safe Storage", "account": "Microsoft Edge",
    },
    "chrome": {
        "db": f"{HOME}/Library/Application Support/Google/Chrome/Default/Cookies",
        "service": "Chrome Safe Storage", "account": "Chrome",
    },
}

def decrypt_cookies(cfg):
    pw = subprocess.run(["security", "find-generic-password", "-w",
                         "-s", cfg["service"], "-a", cfg["account"]],
                        capture_output=True, text=True).stdout.strip()
    if not pw or not os.path.exists(cfg["db"]):
        return None
    key = hashlib.pbkdf2_hmac("sha1", pw.encode(), b"saltysalt", 1003, 16)
    iv = b"\x20" * 16
    con = sqlite3.connect(f"file:{cfg['db']}?mode=ro&immutable=1", uri=True)
    jar = {}
    try:
        rows = con.execute("SELECT name, encrypted_value FROM cookies "
                           "WHERE host_key LIKE '%claude.ai%'").fetchall()
    finally:
        con.close()
    for name, enc in rows:
        e = enc[3:] if enc[:3] == b"v10" else enc
        out = subprocess.run(["openssl", "enc", "-aes-128-cbc", "-d", "-nopad",
                              "-K", key.hex(), "-iv", iv.hex()],
                             input=e, capture_output=True).stdout
        if out:
            out = out[:-out[-1]]            # strip PKCS7 padding
        try:
            val = out.decode("utf-8")
            if not val.isprintable() and len(out) > 32:
                val = out[32:].decode("utf-8", "replace")
        except Exception:
            val = out[32:].decode("utf-8", "replace") if len(out) > 32 else ""
        jar[name] = val
    return jar if jar.get("sessionKey") else None

def fetch(jar):
    from curl_cffi import requests
    s = requests.Session(impersonate="chrome", timeout=8)
    for k, v in jar.items():
        s.cookies.set(k, v, domain=".claude.ai")
    hdr = {"Accept": "application/json", "Referer": "https://claude.ai/"}
    org = jar.get("lastActiveOrg", "")
    if not (org and len(org) > 20):
        r = s.get("https://claude.ai/api/organizations", headers=hdr)
        if r.status_code != 200:
            return {"error": f"orgs {r.status_code}"}
        orgs = r.json()
        org = next((o["uuid"] for o in orgs if o.get("uuid")), None)
        if not org:
            return {"error": "no org"}
    r = s.get(f"https://claude.ai/api/organizations/{org}/usage", headers=hdr)
    if r.status_code == 403:
        return {"error": "session_invalid"}
    if r.status_code != 200:
        return {"error": f"usage {r.status_code}"}
    d = r.json()
    pick = lambda k: d.get(k) if isinstance(d.get(k), dict) else None
    return {
        "five_hour":        pick("five_hour"),
        "seven_day":        pick("seven_day"),
        "seven_day_opus":   pick("seven_day_opus"),
        "seven_day_sonnet": pick("seven_day_sonnet"),
    }

def main():
    order = [os.environ.get("CLAUDE_COOKIE_BROWSER", "edge")]
    for b in ("edge", "chrome"):
        if b not in order:
            order.append(b)
    last = {"error": "no browser session"}
    for b in order:
        cfg = BROWSERS.get(b)
        if not cfg:
            continue
        jar = decrypt_cookies(cfg)
        if not jar:
            continue
        try:
            res = fetch(jar)
        except Exception as e:
            last = {"error": f"{type(e).__name__}"}
            continue
        if "error" not in res:
            res["_browser"] = b
            print(json.dumps(res))
            return
        last = res
    print(json.dumps(last))

if __name__ == "__main__":
    main()
