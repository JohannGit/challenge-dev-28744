function onOpen(){
  SlidesApp.getUi()
  .createMenu("PDF to Slides")
  .addItem('PDF to Slides', 'showSidebar')
  .addToUi();
}

function onInstall(){
  onOpen();
}

function showSidebar(){
  const html = HtmlService.createHtmlOutputFromFile('Sidebar.html')
  .setTitle(' ')
  .setWidth('400');
  SlidesApp.getUi().showSidebar(html);
}
