# 日期助手 (Date Tracker) — WeChat Mini Program

A WeChat Mini Program that:
- Lets you **add events** with a date and note
- Shows a **countdown/count-up** for each event ("还有 N 天" / "已过去 N 天")
- Shows the **gap in days between consecutive events**
- Shows your **live status** based on GPS location: at Home 🏠, at Work 🏢, on a break back at your Hometown/老家 🏡, or Out and About 🚶

## How to run it

1. Download and install **WeChat DevTools** (微信开发者工具): https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html
2. Open DevTools → "Import Project" → select this folder.
3. For the AppID field, either use a **test AppID** (DevTools offers "无 AppID / Test Account") or your own registered Mini Program AppID from https://mp.weixin.qq.com.
4. Click "Compile" — the app should load directly to the home screen.

## Project structure

```
date-tracker/
├── app.js / app.json / app.wxss     # global config, requests location permission
├── utils/util.js                    # day-count math + haversine distance
├── pages/index/                     # home screen: events, gaps, status
├── pages/addEvent/                  # form to add a new event
└── pages/settings/                  # set your Home / Work / Hometown coordinates
```

## Setting up location status

The status logic needs to know where "Home", "Work", and "Hometown" are:

1. On the home screen, tap **设置 (Settings)** in the top-right of the status card.
2. For each place, either type in latitude/longitude manually, or physically go there and tap **📍 使用当前位置 (Use current location)** to auto-fill it.
3. Save. The home screen will then compare your live GPS position against these three points:
   - Within ~300m of Home → "在家"
   - Within ~300m of Work → "在公司"
   - Within ~5km of Hometown → "在老家休息中" (since a hometown is a wider area, not a single building)
   - Otherwise → "在外" (out and about), and it still tells you roughly how far you are from the nearest saved place.

You can tune these radius thresholds in `app.js` → `globalData.radii`.

## Notes

- Data (events + places) is stored locally on-device via `wx.setStorageSync` — no backend/server needed.
- Location requires the user to grant the mini program location permission on first use (a system prompt appears automatically).
- Real GPS testing only works on a physical phone via WeChat DevTools' preview/QR code — the desktop simulator lets you manually fake coordinates under "Simulator → 更多 → 模拟位置".
