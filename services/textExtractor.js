const fs = require('fs');
const pdfParse = require('pdf-parse');
const Tesseract = require('tesseract.js');

async function extractTextFromPDF(filePath) {
  const dataBuffer = fs.readFileSync(filePath);
  const data = await pdfParse(dataBuffer);
   console.log("pdf",result.data.text)
  return data.text;
}

async function extractTextFromImage(filePath) {
  const result = await Tesseract.recognize(filePath, 'eng');
  console.log("img",result.data.text)
  return result.data.text;
}
module.exports ={extractTextFromPDF , extractTextFromImage}