/**
 * Builds the "Student showcase submission" Google Form in the account that runs it.
 *
 * How to run (about 2 minutes):
 *   1. Open https://script.google.com while signed in to hozaifa.dev@gmail.com → "New project".
 *   2. Delete what's in the editor, paste this whole file, click Save (disk icon).
 *   3. Pick `createShowcaseForm` in the toolbar and click Run. Allow the permissions it asks for
 *      (Google warns "unverified app" because you wrote it yourself: Advanced → Go to project).
 *   4. Open "Execution log" at the bottom: it prints the form link to share with students, the edit
 *      link, and the responses sheet. Send the share link to Claude so the site's button points at it.
 *
 * Running it again makes a second, separate form; it never edits or deletes the first one.
 * Questions match src/content/showcase.ts (DOMAINS, TOOLS, consent) on the portfolio.
 */
function createShowcaseForm() {
  var form = FormApp.create('Student showcase submission · Hozaifa Moustafa');
  form
    .setDescription(
      'Send your capstone project for the student showcase at hozaifamoustafa.vercel.app/showcase.\n' +
        'One submission per team. Hozaifa reviews every project before it goes up, and approved projects get their own page you can share.\n\n' +
        'أرسل مشروع التخرج الخاص بفريقك ليُعرض في معرض مشاريع الطلاب. إرسال واحد لكل فريق، وكل مشروع تتم مراجعته قبل النشر.'
    )
    .setConfirmationMessage(
      'Thank you! Hozaifa will review your project and reply by email. شكراً! سيتم مراجعة المشروع والرد عليكم بالبريد.'
    )
    .setAllowResponseEdits(true)
    .setCollectEmail(false)
    .setShowLinkToRespondAgain(false);

  var email = FormApp.createTextValidation().setHelpText('Please enter a valid email.').requireTextIsEmail().build();
  var url = FormApp.createTextValidation().setHelpText('Please paste a full link starting with https://').requireTextIsUrl().build();

  // About the project
  form.addSectionHeaderItem().setTitle('Your project · المشروع');

  form.addTextItem().setTitle('Project title').setHelpText('عنوان المشروع').setRequired(true);

  form
    .addMultipleChoiceItem()
    .setTitle('Domain')
    .setHelpText('The business domain your team kept through the course · مجال المشروع')
    .setChoiceValues(['Retail', 'Engineering', 'Medical', 'Finance', 'E-commerce', 'Sports'])
    .setRequired(true);

  form
    .addMultipleChoiceItem()
    .setTitle('Tool')
    .setHelpText('Which capstone is this? · الأداة')
    .setChoiceValues(['Excel', 'Power BI', 'SQL', 'Python'])
    .setRequired(true);

  form
    .addTextItem()
    .setTitle('Company in your brief')
    .setHelpText('The fictional company from your capstone brief · اسم الشركة في الحالة الدراسية')
    .setRequired(true);

  form
    .addParagraphTextItem()
    .setTitle('Summary (2–3 sentences)')
    .setHelpText("The client's question, and the answer your analysis gave · سؤال العميل والإجابة التي وصلتم لها")
    .setRequired(true);

  form
    .addParagraphTextItem()
    .setTitle('Key findings (2–4, one per line)')
    .setHelpText('Short lines with numbers, e.g. "Returns cost 18% of revenue, mostly from 2 suppliers" · أهم النتائج بالأرقام')
    .setRequired(false);

  // Links
  form.addSectionHeaderItem().setTitle('Links · الروابط');

  form
    .addTextItem()
    .setTitle('Project link')
    .setHelpText(
      'Power BI: File → Embed report → Publish to web, then paste the link. ' +
        'Tableau: your Tableau Public link. SQL / Python: GitHub or Kaggle. ' +
        'Excel: share the file from Google Drive or OneDrive as "Anyone with the link can view".'
    )
    .setValidation(url)
    .setRequired(true);

  form
    .addTextItem()
    .setTitle('Screenshot link (optional)')
    .setHelpText('One clear screenshot of your best page, uploaded to Google Drive and shared as "Anyone with the link" · رابط صورة للمشروع')
    .setValidation(url)
    .setRequired(false);

  // Team and credit
  form.addSectionHeaderItem().setTitle('Your team · الفريق');

  form
    .addParagraphTextItem()
    .setTitle('Team members')
    .setHelpText('Full names, one per line, spelled the way you want them on the site · أسماء أعضاء الفريق، اسم في كل سطر')
    .setRequired(true);

  form
    .addMultipleChoiceItem()
    .setTitle('How should we credit you on the site?')
    .setChoiceValues(['Full names', 'First names only', 'Team name only'])
    .setRequired(true);

  form.addTextItem().setTitle('Team name (optional)').setRequired(false);

  form
    .addMultipleChoiceItem()
    .setTitle('Cohort')
    .setChoiceValues(['EraaSoft, 2026'])
    .showOtherOption(true)
    .setRequired(true);

  form
    .addTextItem()
    .setTitle('Contact email')
    .setHelpText('Where Hozaifa can reply. Never shown on the site · لن يظهر على الموقع')
    .setValidation(email)
    .setRequired(true);

  // Consent
  form.addSectionHeaderItem().setTitle('Permission · الموافقة');

  form
    .addCheckboxItem()
    .setTitle('Permission to publish')
    .setChoiceValues([
      'Every team member agrees to publish this project, and our names as chosen above, on hozaifamoustafa.vercel.app/showcase. We can ask for it to be taken down at any time. · كل أعضاء الفريق موافقون على النشر، ويمكننا طلب الحذف في أي وقت.',
    ])
    .setRequired(true);

  form
    .addCheckboxItem()
    .setTitle('Data check')
    .setChoiceValues([
      "Our project uses only the course's fictional data: no real company data and no personal data. · المشروع يستخدم بيانات الكورس الافتراضية فقط.",
    ])
    .setRequired(true);

  var sheet = SpreadsheetApp.create('Student showcase submissions (responses)');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());

  Logger.log('Share this link with students: ' + form.shortenFormUrl(form.getPublishedUrl()));
  Logger.log('Edit the form: ' + form.getEditUrl());
  Logger.log('Responses sheet: ' + sheet.getUrl());
}
