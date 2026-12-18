# รายงานทดสอบ API — AdsManager (signage_adsmanager)

- **วันที่ทดสอบ:** 2026-11-18
- **Server:** production `https://cds.push-signage.com`
  - REST API: `https://cds.push-signage.com/adsmanager` (ค่า `REACT_APP_API_ADSMANAGER` ใน `.env`)
  - Node API: `https://cds.push-signage.com/adsmanager/nodeapi` (ค่า `REACT_APP_NODEAPI_ADSMANAGER`)
- **ที่มาของรายการ endpoint:** สกัดจาก [src/libs/admin.js](../src/libs/admin.js) — GET 31 ตัวที่ต้องใช้ token, POST 50 ตัว, และ `api/hello-nf/`
- **ผู้ทดสอบ:** ใช้ token ของผู้ใช้ระดับ Account Owner ที่ล็อกอินจริง กับแบรนด์ `DeRK7` (token ไม่ถูกบันทึกในรายงานนี้)

> **หมายเหตุแก้ไข:** ผลทดสอบชุดแรกที่ส่งให้ดูก่อนหน้านี้ใช้ฐาน URL ผิด (ไม่มี `/adsmanager`) เพราะอ่านค่า `.env` ไม่ครบ จึง**ใช้ไม่ได้ทั้งหมด** รายงานนี้คือผลที่ทดสอบใหม่กับฐานที่ถูกต้อง

## 1. สรุป

| หัวข้อ | ผล |
|---|---|
| GET ที่ใช้ token (31 ตัว) | ✅ **ผ่าน 30** · ❌ **ไม่ผ่าน 1** (`get_accounts` — น่าจะจำกัดสิทธิ์เฉพาะ Super Admin รอยืนยัน) |
| `GET /api/hello-nf/` (เช็คการเชื่อมต่อ) | ✅ 200 `{"message":"Hi React Native! from PHP"}` |
| Node API `POST /nodeapi/api/v1/checkscreenpairing` | ✅ ตอบ `{"status":"error","message":"no match found","result":0}` เมื่อใช้ code ปลอม ซึ่งเป็นพฤติกรรมที่ถูกต้อง |
| POST ที่เขียน/ลบ/อัปโหลด/เผยแพร่ (49 ตัว) | ⚪ **ไม่ได้ทดสอบ** เพื่อไม่ให้กระทบข้อมูลบน production |
| ความเร็ว | ส่วนใหญ่ ~95–135 ms · ช้ากว่า: `get_dashboard` ~1.3 s, `get_bookingdashboard` ~1.0 s, `get_screens` ~0.3 s |

**ผ่าน** ในที่นี้หมายถึง: HTTP 200 และเนื้อหาเป็น JSON ที่ไม่ใช่ `status:"error"` หรือ `code` ที่ไม่ใช่ 200 — **ไม่ได้ตรวจว่าข้อมูลที่คืนมาถูกต้องตามธุรกิจ** (ตรวจแค่โครงสร้างและสถานะ)

## 2. วิธีทดสอบ

1. ดึงรายการ endpoint จาก `admin.js` แล้วรวมรายการซ้ำ
2. GET ทุกตัวที่ต้องใช้ token ถูกยิงจริงด้วย [scripts/api-smoke-test.js](../scripts/api-smoke-test.js) (อ่านอย่างเดียว) โดย script หา ID ตัวอย่าง (booking, screen, tag category, media, playlist) จากรายการของ API เองเพื่อทดสอบตัวที่ต้องใช้ ID
3. `get_advertisers` **ไม่ได้ทดสอบ** เพราะต้องใช้ `hash` ที่เข้ารหัสด้วย [src/libs/encryption.js](../src/libs/encryption.js) ของแอป
4. POST ที่เปลี่ยนข้อมูล (create/update/delete/upload/publish และ `login`) **ไม่ยิงจริง**

## 3. ผลรายตัว

### A. GET ที่ต้องใช้ token

| # | Endpoint | ฟังก์ชันใน admin.js | ผล | เวลา | หมายเหตุ |
|---|---|---|---|---|---|
| 1 | `GET /api/v1/get_brands` | getBrand | ✅ PASS | 99 ms |  |
| 2 | `GET /api/v1/get_users` | getUsersList | ✅ PASS | 123 ms |  |
| 3 | `GET /api/v1/get_userroles` | getUserRoles | ✅ PASS | 100 ms |  |
| 4 | `GET /api/v1/get_accounts` | getUserAccount | ❌ FAIL | 106 ms | คืน 404 — น่าจะจำกัดเฉพาะ Super Admin (ดูข้อค้นพบ 1) |
| 5 | `GET /api/v1/get_dashboard` | getDBoard | ✅ PASS | 1266 ms | ช้ากว่าตัวอื่น (~1.3 s) |
| 6 | `GET /api/v1/get_tagcategories` | getTagCatagory | ✅ PASS | 108 ms | คืน array ตรง ๆ ถือว่าปกติ |
| 7 | `GET /api/v1/get_categorytags` | getCategorytags | ✅ PASS | 118 ms |  |
| 8 | `GET /api/v1/get_tags` | getTag | ✅ PASS | 125 ms |  |
| 9 | `GET /api/v1/get_mediarules` | getMediaRules | ✅ PASS | 99 ms |  |
| 10 | `GET /api/v1/get_screens` | getScreens, getScreensWithAdsCapacity | ✅ PASS | 333 ms | ~0.3 s |
| 11 | `GET /api/v1/get_screenlist` | getScreenList, getScreenListFromMediaRule | ✅ PASS | 117 ms |  |
| 12 | `GET /api/v1/get_addscreens` | getScreensInAddScreen | ✅ PASS | 111 ms | ใช้ booking ที่แก้ไขได้ (BookingStatus 1) — booking สถานะอื่นตอบ 404 "Add screen not allow on this booking" ซึ่งเป็นกฎธุรกิจ ไม่ใช่บั๊ก |
| 13 | `GET /api/v1/get_screenoptions` | getScreensOptions | ✅ PASS | 101 ms | ไม่มีฟิลด์ status/code ในเนื้อหา (คืนข้อมูลตรง ๆ) ถือว่าปกติ |
| 14 | `GET /api/v1/get_bookingsb` | getBooking | ✅ PASS | 100 ms |  |
| 15 | `GET /api/v1/get_bookingdashboard` | getDashboardBooking | ✅ PASS | 1012 ms | ช้ากว่าตัวอื่น (~1.0 s) |
| 16 | `GET /api/v1/get_screendashboard` | getDashboardScreen | ✅ PASS | 113 ms |  |
| 17 | `GET /api/v1/get_bookingslots` | getBookingById | ✅ PASS | 107 ms |  |
| 18 | `GET /api/v1/get_bookingcontent` | getBookingContent | ✅ PASS | 108 ms |  |
| 19 | `GET /api/v1/get_content` | getMediaPlaylist | ✅ PASS | 94 ms |  |
| 20 | `GET /api/v1/get_mediaplaylist` | getPlaylist | ✅ PASS | 98 ms |  |
| 21 | `GET /api/v1/get_mediaplaylistcontent` | getMediaPlaylistContent | ✅ PASS | 99 ms |  |
| 22 | `GET /api/v1/get_bookingcontentscreen` | getBookingContentScreen | ✅ PASS | 108 ms |  |
| 23 | `GET /api/v1/get_configurations` | getConfiguration | ✅ PASS | 107 ms | ไม่มีฟิลด์ status/code ในเนื้อหา (คืนข้อมูลตรง ๆ) ถือว่าปกติ |
| 24 | `GET /api/v1/get_media` | getMedia | ✅ PASS | 99 ms |  |
| 25 | `GET /api/v1/get_medias` | getMedias | ✅ PASS | 101 ms |  |
| 26 | `GET /api/v1/get_accountstorage` | getAccountStorage | ✅ PASS | 104 ms |  |
| 27 | `GET /api/v1/get_screenschedule` | getScreenSchulde | ✅ PASS | 101 ms |  |
| 28 | `GET /api/v1/get_screenmedia` | getScreenmedia | ✅ PASS | 97 ms |  |
| 29 | `GET /api/v1/get_medialog` | getMedialog | ✅ PASS | 97 ms |  |
| 30 | `GET /api/v1/get_screenlog` | getScreenlog | ✅ PASS | 102 ms |  |
| 31 | `GET /api/v1/get_activitylog` | getActivitylog | ✅ PASS | 106 ms |  |

### B. POST ที่เปลี่ยนข้อมูล — ไม่ได้ทดสอบ

| # | Endpoint | ฟังก์ชันใน admin.js | สถานะ |
|---|---|---|---|
| 1 | `POST /api/v1/attemptscreenpairing` (Node API) | pairScreen | ⚪ ไม่ได้ทดสอบ |
| 2 | `POST /api/v1/login` | login | ⚪ ไม่ได้ทดสอบ |
| 3 | `POST /api/v1/create_brand` | createBrand | ⚪ ไม่ได้ทดสอบ |
| 4 | `POST /api/v1/update_brand` | editBrand | ⚪ ไม่ได้ทดสอบ |
| 5 | `POST /api/v1/delete_brand` | deleteBrand | ⚪ ไม่ได้ทดสอบ |
| 6 | `POST /api/v1/upload_logo` | saveImgBrand, saveImgUserAccount, saveImgMerchandise, saveImgAccountScreens | ⚪ ไม่ได้ทดสอบ |
| 7 | `POST /api/v1/create_user` | createUser | ⚪ ไม่ได้ทดสอบ |
| 8 | `POST /api/v1/update_user` | updateUser | ⚪ ไม่ได้ทดสอบ |
| 9 | `POST /api/v1/delete_user` | deleteUser | ⚪ ไม่ได้ทดสอบ |
| 10 | `POST /api/v1/create_userrole` | createUserRole | ⚪ ไม่ได้ทดสอบ |
| 11 | `POST /api/v1/update_userrole` | updateUserRole | ⚪ ไม่ได้ทดสอบ |
| 12 | `POST /api/v1/delete_userrole` | deleteUserRole | ⚪ ไม่ได้ทดสอบ |
| 13 | `POST /api/v1/create_account` | createUserAccount | ⚪ ไม่ได้ทดสอบ |
| 14 | `POST /api/v1/update_account` | editUserAccount | ⚪ ไม่ได้ทดสอบ |
| 15 | `POST /api/v1/delete_account` | deleteUserAccount | ⚪ ไม่ได้ทดสอบ |
| 16 | `POST /api/v1/create_advertiser` | createMerchandise | ⚪ ไม่ได้ทดสอบ |
| 17 | `POST /api/v1/delete_advertiser` | deleteMerchandise | ⚪ ไม่ได้ทดสอบ |
| 18 | `POST /api/v1/update_advertiser` | editMerchandise | ⚪ ไม่ได้ทดสอบ |
| 19 | `POST /api/v1/create_tagcategory` | createTagCategory | ⚪ ไม่ได้ทดสอบ |
| 20 | `POST /api/v1/update_tagcategory` | updateTagCategory | ⚪ ไม่ได้ทดสอบ |
| 21 | `POST /api/v1/delete_tagcategory` | deleteTagCategory | ⚪ ไม่ได้ทดสอบ |
| 22 | `POST /api/v1/create_tag` | createTag | ⚪ ไม่ได้ทดสอบ |
| 23 | `POST /api/v1/update_tag` | updateTag | ⚪ ไม่ได้ทดสอบ |
| 24 | `POST /api/v1/delete_tag` | deleteTag | ⚪ ไม่ได้ทดสอบ |
| 25 | `POST /api/v1/create_mediarule` | createMediaRule | ⚪ ไม่ได้ทดสอบ |
| 26 | `POST /api/v1/update_mediarule` | updateMediaRule | ⚪ ไม่ได้ทดสอบ |
| 27 | `POST /api/v1/delete_mediarule` | deleteMediaRule | ⚪ ไม่ได้ทดสอบ |
| 28 | `POST /api/v1/create_screen` | createNewScreen | ⚪ ไม่ได้ทดสอบ |
| 29 | `POST /api/v1/update_screen` | editScreen | ⚪ ไม่ได้ทดสอบ |
| 30 | `POST /api/v1/delete_screen` | deleteScreen | ⚪ ไม่ได้ทดสอบ |
| 31 | `POST /api/v1/create_booking` | createBooking | ⚪ ไม่ได้ทดสอบ |
| 32 | `POST /api/v1/create_bookingscreen` | selectScreenBooking | ⚪ ไม่ได้ทดสอบ |
| 33 | `POST /api/v1/delete_bookingscreen` | deleteScreenBooking | ⚪ ไม่ได้ทดสอบ |
| 34 | `POST /api/v1/update_booking` | updateBookingName | ⚪ ไม่ได้ทดสอบ |
| 35 | `POST /api/v1/update_bookingslots` | updateBookingSlots | ⚪ ไม่ได้ทดสอบ |
| 36 | `POST /api/v1/create_content` | createContent | ⚪ ไม่ได้ทดสอบ |
| 37 | `POST /api/v1/update_bookingcontent` | updateBookingContent | ⚪ ไม่ได้ทดสอบ |
| 38 | `POST /api/v1/delete_bookingcontent` | deleteBookingContent | ⚪ ไม่ได้ทดสอบ |
| 39 | `POST /api/v1/create_mediaplaylist` | createMediaplaylist | ⚪ ไม่ได้ทดสอบ |
| 40 | `POST /api/v1/update_mediaplaylist` | updateMediaplaylist | ⚪ ไม่ได้ทดสอบ |
| 41 | `POST /api/v1/create_mediaplaylistcontent` | createMediaPlaylistContent | ⚪ ไม่ได้ทดสอบ |
| 42 | `POST /api/v1/update_mediaplaylistcontent` | updateMediaPlaylistContent | ⚪ ไม่ได้ทดสอบ |
| 43 | `POST /api/v1/publish_bookingcontent` | publishBookingcontent | ⚪ ไม่ได้ทดสอบ |
| 44 | `POST /api/v1/delete_media` | deleteMedia | ⚪ ไม่ได้ทดสอบ |
| 45 | `POST /api/v1/update_configurations` | updateConfiguration | ⚪ ไม่ได้ทดสอบ |
| 46 | `POST /api/v1/update_screenmediaordering` | updateScreenmediaordering | ⚪ ไม่ได้ทดสอบ |
| 47 | `POST /api/v1/delete_booking` | deleteBooking | ⚪ ไม่ได้ทดสอบ |
| 48 | `POST /api/v1/update_userpassword` | updateUserpassword | ⚪ ไม่ได้ทดสอบ |
| 49 | `POST /api/v1/reset_userpassword` | resetUserpassword | ⚪ ไม่ได้ทดสอบ |

## 4. ข้อค้นพบ

| # | ข้อค้นพบ | ระดับ |
|---|---|---|
| 0 | **Backend ส่ง SQL error `SQLSTATE[HY093]: Invalid parameter number` (พบ 2026-12-02) กระทบอย่างน้อย 2 endpoint:** (ก) `get_dashboard` ส่ง JSON ถูกต้องแล้วมี error ต่อท้าย (ข) `get_screenoptions` ส่ง `[]` (ว่างเปล่า ข้อมูล resolution/ขนาดจอหาย) แล้วตามด้วย error ซ้ำ 2 ครั้ง ซึ่งฝั่งแอปกู้ข้อมูลที่หายไปไม่ได้ รายละเอียดของ (ก): body เป็น JSON ถูกต้องแล้วตามด้วย `{"error":{"text":SQLSTATE[HY093]: Invalid parameter number}}` ทำให้ทั้งก้อน parse ไม่ได้ axios คืนเป็นข้อความ และหน้า Dashboard พังด้วย `Cannot read properties of undefined (reading 'map')` ที่ [Dashboard.jsx:162](../src/pages/Dashboard.jsx#L162) ผลทดสอบวันที่ 2026-11-18 ยังเป็น JSON ปกติ จึงเป็นการเปลี่ยนของ backend ภายหลัง (ยังไม่ทราบสาเหตุ อาจเกี่ยวกับวันที่/เดือน) **ต้องแก้ที่ backend** (จำนวนพารามิเตอร์ใน query ไม่ตรง) ฝั่งแอปใส่ตัวกันพังไว้แล้วที่ [parseApiResponse.js](../src/libs/parseApiResponse.js) | **สูง** |
| 1 | **`get_accounts` คืน `{"status":"error","code":404}`** สำหรับผู้ใช้ Account Owner ที่ทดสอบ (ลองแล้วทั้งไม่ใส่พารามิเตอร์, ใส่ `accountcode`, และ `perpage/page` ได้ 404 เหมือนกัน ขณะที่ endpoint อื่นของผู้ใช้เดียวกันทำงานปกติ) จากโค้ดฝั่งแอป endpoint นี้ถูกใช้เฉพาะผู้ใช้ role **Super Admin** (หน้าเลือก Account [Login.jsx:228-234](../src/pages/Login.jsx#L228-L234), [Brands.jsx:38-42](../src/pages/Brands.jsx#L38-L42) และช่องเลือก Account ใน [User_management.jsx:539](../src/components/User_management.jsx#L539)) จึงน่าจะเป็นการที่ server จำกัดสิทธิ์ ไม่ใช่บั๊ก **แต่ยังไม่ได้ยืนยัน** ต้องทดสอบด้วย token ของ Super Admin ผลกระทบต่อแอปน่าจะไม่มีสำหรับ role อื่น เพราะแอปไม่เรียกใช้ แต่ถ้าถูกเรียก `getUserAccount` จะคืน `false` และ [User_Account.jsx:51](../src/pages/User_Account.jsx#L51) จะได้ `data` เป็น `undefined` | ต่ำ (รอยืนยัน) |
| 2 | Server ตอบ **HTTP 200** แม้เกิดข้อผิดพลาด โดยใส่สถานะในเนื้อหา (`code: 404`) `_axios` ใน [admin.js:64-71](../src/libs/admin.js#L64-L71) เช็คแค่ `status === 200` จึงแยกข้อผิดพลาดไม่ได้ แอปต้องเช็ค `code` ในเนื้อหาเองทีละฟังก์ชัน ซึ่งบางฟังก์ชันไม่ได้เช็ค | ปานกลาง |
| 3 | เมื่อเรียก `GET /adsmanager/api/v1/get_screens` **โดยไม่มี token** ได้ 401 พร้อมข้อความ PHP notice `Undefined index: ...` ปนใน response เป็นการเปิดเผยรายละเอียดภายใน ควรปิด `display_errors` บน production | ปานกลาง |
| 4 | ข้อมูลล็อกอินและข้อมูลฟอร์มส่งใน **query string** (`login?hash=...`, `create_user?hash=...`) URL มักถูกบันทึกใน access log ของ server/proxy (พบจากโค้ด ไม่ได้ทดสอบ) | ปานกลาง |
| 5 | คีย์เข้ารหัสฝังในซอร์สฝั่งเบราว์เซอร์ [encryption.js:2](../src/libs/encryption.js#L2) ทุกคนที่เปิดเว็บเห็นได้ จึงใช้เป็นความลับไม่ได้ | ต่ำ |
| 6 | การลบทุกอย่างใช้ `POST` (`delete_*`) และ `get_bookingcontentscreen` ส่ง body ใน GET ซึ่งบาง proxy จะตัดทิ้ง | ต่ำ |
| 7 | `get_dashboard` และ `get_bookingdashboard` ใช้เวลา ~1.0–1.3 s ช้ากว่าตัวอื่น ~10 เท่า | ข้อมูล |
| 8 | `get_addscreens` ตอบ 404 `Add screen not allow on this booking` กับ booking ที่ไม่อยู่ในสถานะแก้ไขได้ — เป็นกฎธุรกิจ ไม่ใช่บั๊ก | ข้อมูล |

> **หมายเหตุ:** `get_accounts` ถูก comment ออกจาก [scripts/api-smoke-test.js](../scripts/api-smoke-test.js) แล้ว (หน้า User_Account ไม่ได้ใช้งาน) การรันซ้ำจึงเหลือ 30 ตัว ตารางด้านบนเป็นผลการรันครั้งที่ทดสอบ 31 ตัว

## 5. วิธีรันซ้ำ

```powershell
$env:API_TOKEN="<token ที่ได้หลังล็อกอิน>"
$env:BRANDCODE="<brand code>"
node scripts/api-smoke-test.js
```

- token คือค่า `token` ใน cookie `signage-member` (DevTools → Application → Cookies) ต้องล็อกอินค้างไว้และตั้งตัวแปรใน terminal เดียวกับที่รัน
- ตั้ง `OUT=ผล.json` เพื่อบันทึกผลเป็นไฟล์ (ไม่มี token ปน) ตั้ง `BOOKINGID`, `SCREENID` ฯลฯ เพื่อกำหนด ID เอง
- **อย่าวาง token ลงในไฟล์ในโปรเจกต์หรือ commit**

## 6. สิ่งที่ยังไม่ได้ทำ

- ทดสอบ POST ที่เปลี่ยนข้อมูลทั้ง 49 ตัว รวม `login` และ `attemptscreenpairing` (ควรทดสอบบน staging หรือผ่านหน้าเว็บ)
- ตรวจความถูกต้องของข้อมูลที่ API คืน (ตรวจแค่โครงสร้างและสถานะ)
- ทดสอบ `get_advertisers` (ต้องใช้ hash เข้ารหัส)
- ทดสอบกับผู้ใช้ที่มีสิทธิ์ต่างระดับ (ทดสอบเฉพาะ Account Owner)
- ทดสอบ Firebase Realtime Database ([src/utils/Firebase.js](../src/utils/Firebase.js)) ซึ่งเป็นบริการแยก
