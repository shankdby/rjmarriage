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
1. Create a Google Sheet with headers in Row 1:
   `Timestamp | Name | Country Code | Phone | Attending | Guests | Arrival Mode | Events | Song`
2. Open **Extensions → Apps Script** in the Google Sheet and paste:
   ```javascript
   function doPost(e) {
     const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
     const data = JSON.parse(e.postData.contents);
     sheet.appendRow([
       data.timestamp,
       data.name,
       data.countryCode,
       data.phone,
       data.attending,
       data.guests,
       data.arrivalMode,
       data.events,
       data.song
     ]);
     MailApp.sendEmail(
       "hmadhukar1967@gmail.com",
       "Wedding RSVP: " + data.name + " (" + data.attending + ")",
       JSON.stringify(data, null, 2)
     );
     return ContentService.createTextOutput(JSON.stringify({ status: "ok" }))
       .setMimeType(ContentService.MimeType.JSON);
   }
   ```
3. Click **Deploy → New deployment**, select **Web app**, set **Who has access** to **Anyone**, and deploy.
4. Copy the Web App URL and paste it into `rsvpWebhookUrl` in `wedding-config.js`.
