# Rohit & Akshita — Wedding Invitation Website

Static editorial wedding invitation for **Rohit & Akshita** (19–20 February 2027 at The Palace By Park Jewels Hotels & Resorts, Jaipur, Rajasthan), featuring interactive animations, custom audio (`website audio.mpeg`), and RSVP concierge (`index.html`, `styles.css`, `app.js`, `wedding-config.js`, and `assets/`).

## Local Preview
Open `index.html` directly or serve locally:
```bash
python -m http.server 8765
```

## Customize
Edit `wedding-config.js` to update couple names, dates, venue, events, dress codes, travel routes, audio file, and gallery photos.

## Connect RSVP Directly to Google Sheets
1. Create a Google Sheet with headers in Row 1 (`RSVPs!A1:J1`):
   `Timestamp | Name | Country Code | Phone | Attending | Guests | Arrival Mode | Events | Song | RSVP ID`
2. Open **Extensions → Apps Script** in the Google Sheet and paste:
   ```javascript
   function doPost(e) {
     const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("RSVPs")
       || SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
     const data = JSON.parse(e.postData.contents);
     const rowValues = [
       data.timestamp,
       data.name,
       data.countryCode,
       data.phone,
       data.attending,
       data.guests,
       data.arrivalMode,
       data.events,
       data.song,
       data.rsvpId || ""
     ];

     let updated = false;
     if (data.rsvpId) {
       const lastRow = sheet.getLastRow();
       if (lastRow > 1) {
         const ids = sheet.getRange(2, 10, lastRow - 1, 1).getValues();
         for (let i = 0; i < ids.length; i++) {
           if (String(ids[i][0]) === String(data.rsvpId)) {
             sheet.getRange(i + 2, 1, 1, 10).setValues([rowValues]);
             updated = true;
             break;
           }
         }
       }
     }
     if (!updated) {
       sheet.appendRow(rowValues);
     }

     MailApp.sendEmail(
       "hmadhukar1967@gmail.com",
       (updated ? "Updated Wedding RSVP: " : "Wedding RSVP: ") + data.name + " (" + data.attending + ")",
       JSON.stringify(data, null, 2)
     );
     return ContentService.createTextOutput(JSON.stringify({ status: "ok", updated }))
       .setMimeType(ContentService.MimeType.JSON);
   }
   ```
3. Click **Deploy → New deployment**, select **Web app**, set **Who has access** to **Anyone**, and deploy.
4. Copy the Web App URL and paste it into `rsvpWebhookUrl` in `wedding-config.js`.
