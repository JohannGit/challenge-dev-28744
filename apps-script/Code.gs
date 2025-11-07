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
  const shouldShowImage = pageNumber !== 1 && pageNumber !== totalPages && !!slideData.imageUrl;
  const reservedImageWidth = shouldShowImage ? Math.round(pageWidth * 0.25) : 0;
  const imageWidth = reservedImageWidth;
  const imageHeight = pageHeight;
  const imageLeft = pageWidth - reservedImageWidth;
  const imageTop = 0;
  const contentAreaLeft = 70;
  const contentAreaWidth = Math.max(
    320,
    pageWidth - contentAreaLeft - (shouldShowImage ? reservedImageWidth + 40 : 80)
  );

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
    const title = slideData.title || 'Sans titre';
    const titleHeight = Math.min(Math.round(pageHeight * 0.6), 420);
    const titleTop = Math.round((pageHeight - titleHeight) / 2);
    const titleBox = slide.insertTextBox(title);
    titleBox.setLeft(contentAreaLeft);
    titleBox.setTop(titleTop);
    titleBox.setWidth(contentAreaWidth);
    titleBox.setHeight(titleHeight);

    const titleText = titleBox.getText();
    titleText.getTextStyle()
      .setFontFamily('Poppins')
      .setFontSize(56)
      .setBold(true)
      .setForegroundColor('#1a1a1a');
    titleText.getParagraphStyle()
      .setParagraphAlignment(SlidesApp.ParagraphAlignment.START)
      .setSpaceAbove(0)
      .setSpaceBelow(0);
    titleBox.setContentAlignment(SlidesApp.ContentAlignment.MIDDLE);
  } else {
    const titleBox = slide.insertTextBox(slideData.title || 'Sans titre');
    titleBox.setLeft(contentAreaLeft);
    titleBox.setTop(50);
    titleBox.setWidth(contentAreaWidth);
    titleBox.setHeight(80);
    const titleText = titleBox.getText();
    titleText.getTextStyle()
      .setFontFamily('Poppins')
      .setFontSize(32)
      .setBold(true)
      .setForegroundColor('#1a1a1a');

    const contentBox = slide.insertTextBox(slideData.content || '');
    contentBox.setLeft(contentAreaLeft);
    contentBox.setTop(150);
    contentBox.setWidth(contentAreaWidth);
    contentBox.setHeight(pageHeight - 220);
    const contentText = contentBox.getText();
    contentText.getTextStyle()
      .setFontFamily('Open Sans')
      .setFontSize(18)
      .setForegroundColor('#333333');
    contentText.getParagraphStyle().setLineSpacing(200);
  }

  if (shouldShowImage) {
      const response = UrlFetchApp.fetch(slideData.imageUrl);
      const blob = response.getBlob();

      const image = slide.insertImage(blob, imageLeft, imageTop, imageWidth, imageHeight);
      image.setLinkUrl(slideData.imageSourceUrl || slideData.imageUrl);
      image.sendToBack();
  }

  // Pagnitation
    const marginRight = 36;
    const marginBottom = 18;
    const boxWidth = 70;
    const boxHeight = 24;

    const left = shouldShowImage
      ? imageLeft - boxWidth - marginRight
      : pageWidth - boxWidth - marginRight;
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
