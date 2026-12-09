# Making the PDF + Drive delivery automatic

Claude cannot change this itself: the **Weekly research brief** scheduled task was created
through the HTTP API, so only Jasna can edit it, at

> https://claude.ai/code/routines/trig_01P3puWWUAEabbioYPnwLMiX

Two changes are needed there.

## 1. Add the Google Drive connector to the task

The task currently lists only `Claude_Code_Remote`. Google Drive is connected at account level,
but a scheduled task only loads the connectors enabled **on that task**, so its upload tools never
reach the run. Tick **Google Drive** in the task's connector list.

## 2. Append this to the end of the task's prompt

```text
DELIVERY — do all of this every run, never only the notification:
1. Write the brief to briefings/YYYY-MM-DD-pharma-neuro.md in the jasnajarc/routines repo
   (develop on branch claude/admiring-dirac-1v9rpa). Read CLAUDE.md there first.
2. Render it to PDF: node scripts/md2pdf.js briefings/<name>.md briefings/<name>.pdf
   That script (pandoc + headless Chromium) and its stylesheet are committed in the repo.
   Check the result before shipping it — render page 1 to PNG with pdftoppm and look at it.
3. Upload the PDF to the Google Drive folder
   https://drive.google.com/drive/folders/1TmPNecE9yoyQOiWixrHLqrJQ9WdsHq9R
   (folder id 1TmPNecE9yoyQOiWixrHLqrJQ9WdsHq9R), named "Weekly research brief YYYY-MM-DD.pdf",
   using the Google Drive connector. If its tools are not available, do NOT skip the delivery
   silently: attach the PDF with SendUserFile and say plainly in the notification that the
   Drive upload could not be made and why.
4. Commit and push both the .md and the .pdf.
5. Send the brief by PushNotification as usual, and say in it where the PDF went.
```

Until both are done, each run will still produce and commit the PDF and send it as an
attachment, but nothing will land in Drive.
