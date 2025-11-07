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

/**
 * Update document with generated data
 * @param {Array} slides - Slide objects array with title, content
 */
function updateUserDocument(slides) {
  try {
    const currentDocument = SlidesApp.getActivePresentation();
    
    // Delete all except first to keep theme
    const existingSlides = currentDocument.getSlides();
    if (existingSlides.length > 1) {
      for (let i = existingSlides.length - 1; i > 0; i--) {
        existingSlides[i].remove();
      }
    }
    
    let currentSlide = existingSlides.length > 0 ? existingSlides[0] : currentDocument.appendSlide();

    slides.forEach((slideData, index) => {
      if (index === 0) {
        updateSlide(currentSlide, slideData, index + 1, slides.length);
      } else {
        currentSlide = currentDocument.appendSlide();
        updateSlide(currentSlide, slideData, index + 1, slides.length);
      }
    });
    
    return {
      success: true,
      slidesCount: slides.length
    };
  } catch (error) {
    console.error('Error while creating slides:', error);
    throw new Error('Error while creating slides: ' + error.toString());
  }
}

/**
 * Update a slide with provided data
 * @param {Slide} slide - Slide to update
 * @param {Object} slideData - Slide data (title, content)
 * @param {number} pageNumber - current page number
 * @param {number} totalPages - total pages count
 */
function updateSlide(slide, slideData, pageNumber, totalPages) {
  const presentation = SlidesApp.getActivePresentation();
  const pageHeight = presentation.getPageHeight();
  const pageWidth = presentation.getPageWidth();

  // Delete existing slide content
  const pageElements = slide.getPageElements();
  pageElements.forEach(element => {
    element.remove();
  });

  slide.getBackground().setSolidFill('#f5f7ff');

  const barWidth = 4;
  const barHeight = pageHeight * 0.75;
  const barTop = (pageHeight - barHeight) / 2;
  const barLeft = 20;

  const sidebar = slide.insertShape(SlidesApp.ShapeType.RECTANGLE, barLeft, barTop, barWidth, barHeight);
  sidebar.getFill().setSolidFill('#0c7b93');
  sidebar.getBorder().setTransparent();

  if (pageNumber === 1) {
    const boxMaxWidth = Math.min(1000, pageWidth - 160);
    const title = slideData.title || 'Sans titre';

    const titleHeight = Math.round(pageHeight * 0.7);
    const titleLeft = (pageWidth - boxMaxWidth) / 2;
    const titleTop = Math.round((pageHeight - titleHeight) / 2);

    const titleBox = slide.insertTextBox(title);
    titleBox.setLeft(titleLeft);
    titleBox.setTop(titleTop);
    titleBox.setWidth(boxMaxWidth);
    titleBox.setHeight(titleHeight);

    const titleText = titleBox.getText();
    titleText.getTextStyle()
      .setFontFamily('Poppins')
      .setFontSize(56)
      .setBold(true)
      .setForegroundColor('#1a1a1a');
    titleText.getParagraphStyle().setParagraphAlignment(SlidesApp.ParagraphAlignment.CENTER)
    .setSpaceAbove(0)
    .setSpaceBelow(0);
    titleBox.setContentAlignment(SlidesApp.ContentAlignment.MIDDLE);
  } else {
    const titleBox = slide.insertTextBox(slideData.title || 'Sans titre');
    titleBox.setLeft(70);
    titleBox.setTop(50);
    titleBox.setWidth(600);
    titleBox.setHeight(80);
    const titleText = titleBox.getText();
    titleText.getTextStyle()
      .setFontFamily('Poppins')
      .setFontSize(32)
      .setBold(true)
      .setForegroundColor('#1a1a1a');

    const contentBox = slide.insertTextBox(slideData.content || '');
    contentBox.setLeft(70);
    contentBox.setTop(150);
    contentBox.setWidth(600);
    contentBox.setHeight(400);
    const contentText = contentBox.getText();
    contentText.getTextStyle()
      .setFontFamily('Open Sans')
      .setFontSize(18)
      .setForegroundColor('#333333');
    contentText.getParagraphStyle().setLineSpacing(200);
  }

  // Pagnitation
    const marginRight = 36;
    const marginBottom = 18;
    const boxWidth = 70;
    const boxHeight = 24;

    const left = pageWidth - boxWidth - marginRight;
    const top = pageHeight - boxHeight - marginBottom;

    const paginationBox = slide.insertTextBox(`${pageNumber} / ${totalPages}`);
    paginationBox.setLeft(left);
    paginationBox.setTop(top);
    paginationBox.setWidth(boxWidth);
    paginationBox.setHeight(boxHeight);

    const pText = paginationBox.getText();
    pText.getTextStyle()
      .setFontSize(12)
      .setForegroundColor('#666666');
    pText.getParagraphStyle().setParagraphAlignment(SlidesApp.ParagraphAlignment.END);

}
